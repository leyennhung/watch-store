package com.watchstore.chat.realtime;

import com.watchstore.chat.config.ConditionalOnChatEnabled;
import com.watchstore.chat.dto.ConversationResponse;
import com.watchstore.chat.dto.UnreadCountResponse;
import com.watchstore.chat.entity.ChatConversation;
import com.watchstore.chat.entity.ChatMessage;
import com.watchstore.chat.enums.ChatEventType;
import com.watchstore.chat.enums.ConversationStatus;
import com.watchstore.chat.event.ChatConversationChangedEvent;
import com.watchstore.chat.event.ChatMessageCreatedEvent;
import com.watchstore.chat.event.ChatMessageReadEvent;
import com.watchstore.chat.mapper.ChatMapper;
import com.watchstore.chat.mapper.ChatViewer;
import com.watchstore.chat.repository.ChatConversationRepository;
import com.watchstore.chat.repository.ChatMessageRepository;
import com.watchstore.chat.service.ChatConversationSupport;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.TransactionDefinition;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;
import org.springframework.transaction.support.TransactionTemplate;

import java.util.*;

/**
 * Đẩy event realtime qua STOMP SAU KHI transaction nghiệp vụ commit thành công.
 *
 * <ul>
 *     <li>{@code @TransactionalEventListener(AFTER_COMMIT)}: transaction bị rollback thì không phát gì.</li>
 *     <li>Đọc lại dữ liệu mới nhất trong transaction chỉ đọc riêng, rồi tính người nhận từ trạng thái HIỆN TẠI
 *         (người phụ trách mới nhất). Nhân viên vừa bị chuyển giao chỉ nhận bản rút gọn (id, trạng thái)
 *         để gỡ hội thoại khỏi màn hình, không nhận nội dung.</li>
 *     <li>Lỗi khi gửi WebSocket chỉ được ghi log, không ảnh hưởng dữ liệu đã lưu; client đồng bộ lại qua REST.</li>
 * </ul>
 *
 * Người nhận:
 * khách hàng (góc nhìn khách), người phụ trách (góc nhìn hỗ trợ), topic giám sát (supervisor),
 * topic hàng chờ (chỉ khi hội thoại đang/vừa ở trạng thái WAITING).
 */
@Slf4j
@Component
@ConditionalOnChatEnabled
public class ChatRealtimePublisher {

    private final SimpMessagingTemplate messagingTemplate;
    private final ChatConversationRepository conversationRepository;
    private final ChatMessageRepository messageRepository;
    private final ChatConversationSupport support;
    private final ChatMapper mapper;
    private final TransactionTemplate readTransaction;

    public ChatRealtimePublisher(
            SimpMessagingTemplate messagingTemplate,
            ChatConversationRepository conversationRepository,
            ChatMessageRepository messageRepository,
            ChatConversationSupport support,
            ChatMapper mapper,
            PlatformTransactionManager transactionManager
    ) {
        this.messagingTemplate = messagingTemplate;
        this.conversationRepository = conversationRepository;
        this.messageRepository = messageRepository;
        this.support = support;
        this.mapper = mapper;
        this.readTransaction = new TransactionTemplate(transactionManager);
        this.readTransaction.setPropagationBehavior(TransactionDefinition.PROPAGATION_REQUIRES_NEW);
        this.readTransaction.setReadOnly(true);
    }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onMessageCreated(ChatMessageCreatedEvent event) {
        safely("MESSAGE_CREATED", () -> readTransaction.executeWithoutResult(status -> publishMessage(event)));
    }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onConversationChanged(ChatConversationChangedEvent event) {
        safely(event.type().name(), () -> readTransaction.executeWithoutResult(status -> publishConversation(event)));
    }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onMessageRead(ChatMessageReadEvent event) {
        safely("MESSAGE_READ", () -> readTransaction.executeWithoutResult(status -> publishRead(event)));
    }

    private void publishMessage(ChatMessageCreatedEvent event) {
        ChatConversation c = conversationRepository.findDetailById(event.conversationId()).orElse(null);
        ChatMessage m = messageRepository.findWithSenderById(event.messageId()).orElse(null);
        if (c == null || m == null) {
            return;
        }
        ChatConversationSupport.Extras extras = support.loadExtras(List.of(c));
        UUID customerId = c.getCustomerId();
        UUID assigneeId = c.getAssignedStaffId();

        // Khách hàng: mọi tin trong hội thoại của mình (kể cả tin của chính mình, để đồng bộ các tab khác).
        ChatViewer customerViewer = ChatViewer.customer(customerId);
        toUser(customerId, ChatEventType.MESSAGE_CREATED, c.getId(), Map.of(
                "message", mapper.toMessage(m, customerId, customerViewer),
                "conversation", mapper.toConversation(c, customerViewer, extras.order(c), extras.product(c), null)));
        toUser(customerId, ChatEventType.UNREAD_COUNT_UPDATED, c.getId(), new UnreadCountResponse(c.getCustomerUnreadCount()));

        // Người phụ trách hiện tại.
        if (assigneeId != null) {
            ChatViewer viewer = ChatViewer.support(assigneeId);
            toUser(assigneeId, ChatEventType.MESSAGE_CREATED, c.getId(), Map.of(
                    "message", mapper.toMessage(m, customerId, viewer),
                    "conversation", mapper.toConversation(c, viewer, extras.order(c), extras.product(c), null)));
        }

        // Supervisor và hàng chờ (góc nhìn hỗ trợ chung, không gắn người xem cụ thể).
        ChatViewer topicViewer = ChatViewer.supportTopic();
        Map<String, Object> supportPayload = Map.of(
                "message", mapper.toMessage(m, customerId, topicViewer),
                "conversation", mapper.toConversation(c, topicViewer, extras.order(c), extras.product(c), null));
        toTopic(ChatDestinations.TOPIC_MONITOR, ChatEventType.MESSAGE_CREATED, c.getId(), supportPayload);
        if (c.getStatus() == ConversationStatus.WAITING) {
            toTopic(ChatDestinations.TOPIC_QUEUE, ChatEventType.MESSAGE_CREATED, c.getId(), supportPayload);
        }
    }

    private void publishConversation(ChatConversationChangedEvent event) {
        ChatConversation c = conversationRepository.findDetailById(event.conversationId()).orElse(null);
        if (c == null) {
            return;
        }
        ChatConversationSupport.Extras extras = support.loadExtras(List.of(c));
        UUID customerId = c.getCustomerId();
        UUID assigneeId = c.getAssignedStaffId();
        ChatEventType type = event.type();

        ChatViewer customerViewer = ChatViewer.customer(customerId);
        toUser(customerId, type, c.getId(), Map.of("conversation",
                mapper.toConversation(c, customerViewer, extras.order(c), extras.product(c), null)));

        if (assigneeId != null) {
            ChatViewer viewer = ChatViewer.support(assigneeId);
            toUser(assigneeId, type, c.getId(), Map.of("conversation",
                    mapper.toConversation(c, viewer, extras.order(c), extras.product(c), null)));
        }

        // Người phụ trách cũ (vừa bị chuyển giao / trả về hàng chờ): chỉ nhận id + trạng thái để gỡ khỏi màn hình.
        UUID previous = event.previousAssigneeId();
        if (previous != null && !previous.equals(assigneeId)) {
            Map<String, Object> stub = new HashMap<>();
            stub.put("conversation", mapper.toConversationStub(c));
            stub.put("accessRevoked", true);
            toUser(previous, type, c.getId(), stub);
        }

        ChatViewer topicViewer = ChatViewer.supportTopic();
        ConversationResponse supportView = mapper.toConversation(c, topicViewer, extras.order(c), extras.product(c), null);
        toTopic(ChatDestinations.TOPIC_MONITOR, type, c.getId(), Map.of("conversation", supportView));

        if (c.getStatus() == ConversationStatus.WAITING) {
            toTopic(ChatDestinations.TOPIC_QUEUE, type, c.getId(), Map.of("conversation", supportView));
        } else if (event.previousStatus() == ConversationStatus.WAITING || type == ChatEventType.CONVERSATION_CREATED) {
            // Hội thoại vừa rời hàng chờ: chỉ báo id + trạng thái để các nhân viên khác gỡ khỏi danh sách.
            toTopic(ChatDestinations.TOPIC_QUEUE, type, c.getId(), Map.of("conversation", mapper.toConversationStub(c)));
        }
    }

    private void publishRead(ChatMessageReadEvent event) {
        ChatConversation c = conversationRepository.findDetailById(event.conversationId()).orElse(null);
        if (c == null) {
            return;
        }
        UUID customerId = c.getCustomerId();
        UUID assigneeId = c.getAssignedStaffId();
        String side = event.customerSide() ? "CUSTOMER" : "SUPPORT";

        ChatViewer customerViewer = ChatViewer.customer(customerId);
        Map<String, Object> customerPayload = new HashMap<>();
        customerPayload.put("side", side);
        customerPayload.put("lastReadMessageId", event.lastReadMessageId());
        customerPayload.put("conversation", mapper.toConversation(c, customerViewer, null, null, null));
        toUser(customerId, ChatEventType.MESSAGE_READ, c.getId(), customerPayload);
        if (event.customerSide()) {
            toUser(customerId, ChatEventType.UNREAD_COUNT_UPDATED, c.getId(), new UnreadCountResponse(c.getCustomerUnreadCount()));
        }

        ChatViewer topicViewer = ChatViewer.supportTopic();
        Map<String, Object> supportPayload = new HashMap<>();
        supportPayload.put("side", side);
        supportPayload.put("lastReadMessageId", event.lastReadMessageId());
        supportPayload.put("conversation", mapper.toConversation(c, topicViewer, null, null, null));
        if (assigneeId != null) {
            toUser(assigneeId, ChatEventType.MESSAGE_READ, c.getId(), supportPayload);
        }
        toTopic(ChatDestinations.TOPIC_MONITOR, ChatEventType.MESSAGE_READ, c.getId(), supportPayload);
        if (c.getStatus() == ConversationStatus.WAITING) {
            toTopic(ChatDestinations.TOPIC_QUEUE, ChatEventType.MESSAGE_READ, c.getId(), supportPayload);
        }
    }

    private void toUser(UUID userId, ChatEventType type, Long conversationId, Object data) {
        messagingTemplate.convertAndSendToUser(userId.toString(), ChatDestinations.USER_EVENTS,
                ChatEventEnvelope.of(type, conversationId, data));
    }

    private void toTopic(String destination, ChatEventType type, Long conversationId, Object data) {
        messagingTemplate.convertAndSend(destination, ChatEventEnvelope.of(type, conversationId, data));
    }

    private void safely(String what, Runnable action) {
        try {
            action.run();
        } catch (RuntimeException e) {
            // Dữ liệu đã được lưu; client sẽ đồng bộ lại qua REST khi reconnect hoặc mở hội thoại.
            log.warn("Không phát được event realtime {}: {}", what, e.getClass().getSimpleName());
        }
    }
}
