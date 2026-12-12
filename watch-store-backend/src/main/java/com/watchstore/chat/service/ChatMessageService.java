package com.watchstore.chat.service;

import com.watchstore.chat.config.ChatProperties;
import com.watchstore.chat.dto.ChatMessageResponse;
import com.watchstore.chat.dto.CursorPageResponse;
import com.watchstore.chat.dto.SendMessageRequest;
import com.watchstore.chat.entity.ChatAttachment;
import com.watchstore.chat.entity.ChatConversation;
import com.watchstore.chat.entity.ChatMessage;
import com.watchstore.chat.enums.*;
import com.watchstore.chat.event.ChatConversationChangedEvent;
import com.watchstore.chat.event.ChatMessageCreatedEvent;
import com.watchstore.chat.exception.ChatErrorCode;
import com.watchstore.chat.exception.ChatException;
import com.watchstore.chat.mapper.ChatMapper;
import com.watchstore.chat.mapper.ChatViewer;
import com.watchstore.chat.repository.ChatAttachmentRepository;
import com.watchstore.chat.repository.ChatConversationRepository;
import com.watchstore.chat.repository.ChatMessageRepository;
import com.watchstore.user.entity.User;
import jakarta.persistence.EntityManager;
import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;
import java.util.*;

/**
 * Nghiệp vụ tin nhắn: gửi (kèm tệp đính kèm), đọc lịch sử.
 *
 * Luồng gửi tin (một transaction):
 * <ol>
 *     <li>Kiểm tra idempotency theo (người gửi, clientMessageId): đã có thì trả lại bản đã lưu.</li>
 *     <li>Khóa dòng hội thoại (PESSIMISTIC_WRITE), kiểm tra quyền và trạng thái từ dữ liệu mới nhất.</li>
 *     <li>Khóa và kiểm tra tệp đính kèm (thuộc người gửi, cùng hội thoại, đang PENDING).</li>
 *     <li>Lưu tin nhắn, gắn tệp, cập nhật bộ đếm chưa đọc.</li>
 *     <li>Phát ChatMessageCreatedEvent; WebSocket chỉ gửi sau khi transaction commit thành công.</li>
 * </ol>
 * Không gọi dịch vụ mạng (Cloudinary) trong transaction này.
 */
@Service
@RequiredArgsConstructor
public class ChatMessageService {

    private static final List<MessageSenderType> SUPPORT_SENDER_TYPES = List.of(MessageSenderType.STAFF, MessageSenderType.ADMIN);

    private final ChatConversationRepository conversationRepository;
    private final ChatMessageRepository messageRepository;
    private final ChatAttachmentRepository attachmentRepository;
    private final ChatConversationSupport support;
    private final ChatAccessPolicy accessPolicy;
    private final ChatRateLimitService rateLimitService;
    private final ChatMapper mapper;
    private final ChatProperties properties;
    private final EntityManager entityManager;
    private final ApplicationEventPublisher events;

    /** Kết quả gửi tin; {@code created = false} khi là request gửi lại (idempotent). */
    public record SendResult(ChatMessageResponse message, boolean created) {
    }

    /**
     * Gửi tin nhắn vào hội thoại.
     *
     * Quyền: khách hàng gửi vào hội thoại của mình (chưa CLOSED); phía hỗ trợ theo ChatAccessPolicy.canSend.
     * Hiệu ứng phụ: khách nhắn khi RESOLVED sẽ mở lại hội thoại; supervisor trả lời hội thoại WAITING
     * sẽ tự tiếp nhận hội thoại đó.
     *
     * @throws ChatException 404 nếu không có quyền xem, 409 nếu hội thoại đã đóng/không cho phép gửi,
     *                       429 nếu vượt rate limit, 400/409 nếu nội dung hoặc tệp đính kèm không hợp lệ
     */
    /*
     * READ COMMITTED: lần kiểm tra trùng thứ hai (sau khi giữ khóa hội thoại) phải thấy tin vừa được
     * request song song commit. Ở REPEATABLE READ (mặc định InnoDB), lần kiểm tra đầu tiên đã tạo snapshot
     * nên lần kiểm tra lại không thấy tin mới và chèn bản trùng (đã tái hiện: 3 request cùng clientMessageId).
     */
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public SendResult send(ChatActor actor, Long conversationId, SendMessageRequest request) {
        String content = normalizeContent(request.getContent());
        List<Long> attachmentIds = distinct(request.getAttachmentIds());
        validatePayload(content, attachmentIds);

        // 1. Gửi lại cùng clientMessageId: trả bản đã lưu, không tạo bản ghi mới, không phát event mới.
        Optional<SendResult> duplicate = findDuplicate(actor, conversationId, request.getClientMessageId());
        if (duplicate.isPresent()) {
            return duplicate.get();
        }

        rateLimitService.check(
                "msg", actor.userId(),
                actor.isCustomerContext()
                        ? properties.getRateLimit().getCustomerMessagesPer10Seconds()
                        : properties.getRateLimit().getSupportMessagesPer10Seconds(),
                10
        );

        // 2. Khóa hội thoại: các thao tác ghi trên cùng hội thoại được tuần tự hóa.
        ChatConversation conversation = conversationRepository.findByIdForUpdate(conversationId)
                .orElseThrow(() -> new ChatException(ChatErrorCode.CHAT_CONVERSATION_NOT_FOUND));
        accessPolicy.requireView(actor, conversation);

        // Kiểm tra lại sau khi giữ khóa: request trùng chạy song song đã commit trước đó.
        duplicate = findDuplicate(actor, conversationId, request.getClientMessageId());
        if (duplicate.isPresent()) {
            return duplicate.get();
        }

        ChatMessage message = insertMessage(actor, conversation, request.getClientMessageId(), content, attachmentIds);
        return new SendResult(toResponse(message, conversation, actor), true);
    }

    /**
     * Lưu tin nhắn khi đã giữ khóa hội thoại. Dùng chung cho gửi tin thường và tin nhắn đầu tiên khi tạo hội thoại.
     */
    ChatMessage insertMessage(ChatActor actor, ChatConversation conversation, String clientMessageId,
                              String content, List<Long> attachmentIds) {
        prepareConversationForSender(actor, conversation);

        LocalDateTime now = LocalDateTime.now().withNano(0);
        List<ChatAttachment> attachments = lockAttachments(actor, conversation, attachmentIds, now);

        ChatMessage message = messageRepository.save(ChatMessage.builder()
                .conversationId(conversation.getId())
                .sender(entityManager.getReference(User.class, actor.userId()))
                .senderType(actor.senderType())
                .messageType(resolveMessageType(attachments))
                .content(content)
                .clientMessageId(clientMessageId)
                .createdAt(now)
                .build());

        for (int i = 0; i < attachments.size(); i++) {
            ChatAttachment attachment = attachments.get(i);
            attachment.setMessage(message);
            attachment.setStatus(AttachmentStatus.ATTACHED);
            attachment.setSortOrder(i);
            attachment.setExpiresAt(null);
        }
        message.getAttachments().addAll(attachments);

        // Người gửi coi như đã đọc tới tin của mình; phía còn lại tăng số tin chưa đọc.
        support.updateLastMessage(conversation, message, actor.userId());
        if (actor.isCustomerContext()) {
            conversation.setSupportUnreadCount(conversation.getSupportUnreadCount() + 1);
            conversation.setCustomerLastReadMessageId(message.getId());
            conversation.setCustomerUnreadCount(0);
        } else {
            conversation.setCustomerUnreadCount(conversation.getCustomerUnreadCount() + 1);
            conversation.setSupportLastReadMessageId(message.getId());
            conversation.setSupportUnreadCount(0);
        }

        events.publishEvent(new ChatMessageCreatedEvent(conversation.getId(), message.getId()));
        return message;
    }

    /**
     * Kiểm tra quyền gửi và áp dụng chuyển trạng thái đi kèm:
     * khách nhắn khi RESOLVED thì mở lại; supervisor trả lời WAITING thì tự tiếp nhận.
     */
    private void prepareConversationForSender(ChatActor actor, ChatConversation c) {
        if (actor.isCustomerContext() && c.getStatus() == ConversationStatus.CLOSED) {
            throw new ChatException(ChatErrorCode.CHAT_CONVERSATION_CLOSED);
        }
        if (!accessPolicy.canSend(actor, c)) {
            throw new ChatException(ChatErrorCode.CHAT_FORBIDDEN,
                    c.getStatus() == ConversationStatus.WAITING
                            ? "Vui lòng tiếp nhận cuộc hội thoại trước khi trả lời"
                            : null);
        }

        if (actor.isCustomerContext() && c.getStatus() == ConversationStatus.RESOLVED) {
            reopenByCustomer(c);
        } else if (!actor.isCustomerContext() && c.getStatus() == ConversationStatus.WAITING) {
            claimForSupervisor(actor, c);
        }
    }

    /** Khách nhắn lại khi RESOLVED: giữ người phụ trách nếu họ còn đủ điều kiện, nếu không trả về hàng chờ. */
    private void reopenByCustomer(ChatConversation c) {
        ConversationStatus previous = c.getStatus();
        User assignee = c.getAssignedStaff();
        c.setResolvedAt(null);
        c.setResolvedBy(null);
        if (assignee != null && support.isEligibleAgent(assignee.getId())) {
            support.changeStatus(c, ConversationStatus.IN_PROGRESS, c.getCustomerId(), "Khách hàng nhắn lại");
        } else {
            UUID previousAssignee = assignee == null ? null : assignee.getId();
            c.setAssignedStaff(null);
            c.setAssignedAt(null);
            support.changeStatus(c, ConversationStatus.WAITING, c.getCustomerId(), "Khách hàng nhắn lại");
            if (previousAssignee != null) {
                support.recordAssignment(c, previousAssignee, null, c.getCustomerId(),
                        AssignmentAction.AUTO_RETURN, "Nhân viên phụ trách không còn đủ điều kiện");
            }
        }
        support.appendSystemMessage(c, "CONVERSATION_REOPENED", "Cuộc hội thoại đã được mở lại");
        events.publishEvent(new ChatConversationChangedEvent(
                c.getId(), ChatEventType.CONVERSATION_STATUS_CHANGED, assignee == null ? null : assignee.getId(), previous));
    }

    private void claimForSupervisor(ChatActor actor, ChatConversation c) {
        User me = entityManager.getReference(User.class, actor.userId());
        c.setAssignedStaff(me);
        c.setAssignedAt(LocalDateTime.now().withNano(0));
        support.changeStatus(c, ConversationStatus.IN_PROGRESS, actor.userId(), null);
        support.recordAssignment(c, null, actor.userId(), actor.userId(), AssignmentAction.CLAIM, null);
        support.appendSystemMessage(c, "CONVERSATION_ASSIGNED",
                support.staffDisplayName(entityManager.find(User.class, actor.userId())) + " đã tiếp nhận cuộc hội thoại");
        events.publishEvent(new ChatConversationChangedEvent(
                c.getId(), ChatEventType.CONVERSATION_ASSIGNED, null, ConversationStatus.WAITING));
    }

    /**
     * Khóa các tệp đính kèm và kiểm tra: thuộc đúng người gửi, đúng hội thoại, đang PENDING, chưa hết hạn,
     * đúng giới hạn số lượng/loại. Khóa dòng ngăn hai request dùng cùng một tệp và ngăn job dọn dẹp chạy chen vào.
     */
    private List<ChatAttachment> lockAttachments(ChatActor actor, ChatConversation c, List<Long> ids, LocalDateTime now) {
        if (ids.isEmpty()) {
            return List.of();
        }
        Map<Long, ChatAttachment> byId = new HashMap<>();
        for (ChatAttachment a : attachmentRepository.findForUpdate(ids, c.getId())) {
            byId.put(a.getId(), a);
        }
        List<ChatAttachment> ordered = new ArrayList<>(ids.size());
        for (Long id : ids) {
            ChatAttachment a = byId.get(id);
            if (a == null
                    || !Objects.equals(a.getUploadedBy(), actor.userId())
                    || a.getStatus() != AttachmentStatus.PENDING
                    || a.getMessage() != null
                    || (a.getExpiresAt() != null && !a.getExpiresAt().isAfter(now))) {
                throw new ChatException(ChatErrorCode.CHAT_ATTACHMENT_UNAVAILABLE);
            }
            ordered.add(a);
        }

        long images = ordered.stream().filter(a -> a.getResourceType() == AttachmentResourceType.IMAGE).count();
        long videos = ordered.size() - images;
        ChatProperties.Attachment limits = properties.getAttachment();
        if ((images > 0 && videos > 0) || images > limits.getMaxImagesPerMessage() || videos > limits.getMaxVideosPerMessage()) {
            throw new ChatException(ChatErrorCode.CHAT_ATTACHMENT_LIMIT,
                    "Mỗi tin nhắn tối đa " + limits.getMaxImagesPerMessage() + " ảnh hoặc "
                            + limits.getMaxVideosPerMessage() + " video, không gửi chung ảnh và video");
        }
        return ordered;
    }

    private ChatMessageType resolveMessageType(List<ChatAttachment> attachments) {
        if (attachments.isEmpty()) {
            return ChatMessageType.TEXT;
        }
        return attachments.get(0).getResourceType() == AttachmentResourceType.VIDEO
                ? ChatMessageType.VIDEO
                : ChatMessageType.IMAGE;
    }

    /** Tìm tin nhắn đã lưu theo clientMessageId (dùng khi tạo hội thoại bị gửi lại). */
    Optional<SendResult> findExistingForRetry(ChatActor actor, Long conversationId, String clientMessageId) {
        return findDuplicate(actor, conversationId, clientMessageId);
    }

    private Optional<SendResult> findDuplicate(ChatActor actor, Long conversationId, String clientMessageId) {
        List<ChatMessage> existing = messageRepository.findBySenderAndClientMessageId(actor.userId(), clientMessageId);
        if (existing.isEmpty()) {
            return Optional.empty();
        }
        ChatMessage message = existing.get(0);
        if (!Objects.equals(message.getConversationId(), conversationId)) {
            throw new ChatException(ChatErrorCode.CHAT_DUPLICATE_CLIENT_MESSAGE);
        }
        ChatConversation conversation = conversationRepository.findDetailById(conversationId)
                .orElseThrow(() -> new ChatException(ChatErrorCode.CHAT_CONVERSATION_NOT_FOUND));
        accessPolicy.requireView(actor, conversation);
        return Optional.of(new SendResult(toResponse(message, conversation, actor), false));
    }

    /**
     * Lịch sử tin nhắn theo cursor.
     * {@code before}: lấy các tin cũ hơn (cuộn lên). {@code after}: lấy các tin mới hơn (đồng bộ sau reconnect).
     * Kết quả luôn sắp xếp theo id tăng dần.
     */
    @Transactional(readOnly = true)
    public CursorPageResponse<ChatMessageResponse> listMessages(ChatActor actor, Long conversationId,
                                                                Long before, Long after, Integer limit) {
        if (before != null && after != null) {
            throw new ChatException(ChatErrorCode.CHAT_INVALID_CURSOR, "Chỉ dùng một trong hai tham số before hoặc after");
        }
        ChatConversation conversation = conversationRepository.findDetailById(conversationId)
                .orElseThrow(() -> new ChatException(ChatErrorCode.CHAT_CONVERSATION_NOT_FOUND));
        accessPolicy.requireView(actor, conversation);

        int size = Math.min(Math.max(limit == null ? properties.getMessagePageSize() : limit, 1),
                properties.getMessagePageSizeMax());
        PageRequest page = PageRequest.of(0, size + 1);

        List<ChatMessage> rows;
        boolean hasMore;
        String nextCursor;
        if (after != null) {
            rows = new ArrayList<>(messageRepository.findPageAfter(conversationId, after, page));
            hasMore = rows.size() > size;
            if (hasMore) rows = rows.subList(0, size);
            nextCursor = rows.isEmpty() ? null : String.valueOf(rows.get(rows.size() - 1).getId());
        } else {
            rows = new ArrayList<>(messageRepository.findPageBefore(conversationId, before, page));
            hasMore = rows.size() > size;
            if (hasMore) rows = rows.subList(0, size);
            Collections.reverse(rows);
            nextCursor = rows.isEmpty() ? null : String.valueOf(rows.get(0).getId());
        }

        UUID customerId = conversation.getCustomerId();
        ChatViewer viewer = viewer(actor);
        List<ChatMessageResponse> items = rows.stream()
                .map(m -> mapper.toMessage(m, customerId, viewer))
                .toList();
        return new CursorPageResponse<>(items, hasMore ? nextCursor : null, hasMore);
    }

    private ChatMessageResponse toResponse(ChatMessage message, ChatConversation conversation, ChatActor actor) {
        return mapper.toMessage(message, conversation.getCustomerId(), viewer(actor));
    }

    static ChatViewer viewer(ChatActor actor) {
        return actor.isCustomerContext() ? ChatViewer.customer(actor.userId()) : ChatViewer.support(actor.userId());
    }

    /** Bỏ ký tự điều khiển (giữ xuống dòng/tab), cắt khoảng trắng đầu cuối. Nội dung hiển thị dạng văn bản thuần. */
    String normalizeContent(String content) {
        if (content == null) {
            return null;
        }
        String cleaned = content.replaceAll("[\\p{Cntrl}&&[^\\n\\t\\r]]", "").replace("\r\n", "\n").strip();
        return cleaned.isEmpty() ? null : cleaned;
    }

    void validatePayload(String content, List<Long> attachmentIds) {
        if (!StringUtils.hasText(content) && attachmentIds.isEmpty()) {
            throw new ChatException(ChatErrorCode.CHAT_INVALID_MESSAGE);
        }
        if (content != null && content.length() > properties.getMessageMaxLength()) {
            throw new ChatException(ChatErrorCode.CHAT_MESSAGE_TOO_LONG,
                    "Nội dung tối đa " + properties.getMessageMaxLength() + " ký tự");
        }
    }

    static List<Long> distinct(List<Long> ids) {
        if (ids == null || ids.isEmpty()) {
            return List.of();
        }
        return ids.stream().filter(Objects::nonNull).distinct().toList();
    }

    /** Số tin của phía hỗ trợ mà khách chưa đọc sau {@code afterId}. */
    long countSupportMessagesAfter(ChatConversation c, long afterId) {
        return messageRepository.countSupportMessagesAfter(c.getId(), afterId, SUPPORT_SENDER_TYPES, c.getCustomerId());
    }

    long countCustomerMessagesAfter(ChatConversation c, long afterId) {
        return messageRepository.countCustomerMessagesAfter(c.getId(), afterId, MessageSenderType.CUSTOMER, c.getCustomerId());
    }
}
