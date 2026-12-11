package com.watchstore.chat.service;

import com.watchstore.chat.constant.ChatPermissions;
import com.watchstore.chat.dto.ConversationResponse;
import com.watchstore.chat.entity.ChatAssignment;
import com.watchstore.chat.entity.ChatConversation;
import com.watchstore.chat.entity.ChatMessage;
import com.watchstore.chat.entity.ChatStatusHistory;
import com.watchstore.chat.enums.AssignmentAction;
import com.watchstore.chat.enums.ChatMessageType;
import com.watchstore.chat.enums.ConversationStatus;
import com.watchstore.chat.enums.MessageSenderType;
import com.watchstore.chat.event.ChatMessageCreatedEvent;
import com.watchstore.chat.repository.ChatAssignmentRepository;
import com.watchstore.chat.repository.ChatLookupRepository;
import com.watchstore.chat.repository.ChatMessageRepository;
import com.watchstore.chat.repository.ChatStatusHistoryRepository;
import com.watchstore.order.entity.Order;
import com.watchstore.product.entity.Product;
import com.watchstore.user.entity.User;
import com.watchstore.user.entity.UserStatus;
import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

/**
 * Các thao tác ghi dùng chung cho ChatConversationService và ChatMessageService:
 * ghi lịch sử trạng thái / phân công, thêm tin nhắn hệ thống, cập nhật "tin nhắn cuối".
 * Mọi phương thức ở đây được gọi bên trong transaction của service, khi dòng hội thoại đã bị khóa.
 */
@Component
@RequiredArgsConstructor
public class ChatConversationSupport {

    static final List<String> SUPPORT_PERMISSIONS = List.of(
            ChatPermissions.CUSTOMER_SUPPORT,
            ChatPermissions.CUSTOMER_SUPPORT_MANAGE
    );

    private static final int PREVIEW_LENGTH = 200;

    private final ChatMessageRepository messageRepository;
    private final ChatStatusHistoryRepository statusHistoryRepository;
    private final ChatAssignmentRepository assignmentRepository;
    private final ChatLookupRepository lookupRepository;
    private final ApplicationEventPublisher events;

    /** Ghi lịch sử và đổi trạng thái. {@code actorId = null} nghĩa là hệ thống thực hiện. */
    public void changeStatus(ChatConversation c, ConversationStatus to, UUID actorId, String reason) {
        ConversationStatus from = c.getStatus();
        c.setStatus(to);
        statusHistoryRepository.save(ChatStatusHistory.builder()
                .conversationId(c.getId())
                .fromStatus(from)
                .toStatus(to)
                .changedBy(actorId)
                .reason(reason)
                .build());
    }

    public void recordAssignment(ChatConversation c, UUID previousStaffId, UUID newStaffId,
                                 UUID assignedBy, AssignmentAction action, String reason) {
        assignmentRepository.save(ChatAssignment.builder()
                .conversationId(c.getId())
                .previousStaffId(previousStaffId)
                .newStaffId(newStaffId)
                .assignedBy(assignedBy)
                .action(action)
                .reason(reason)
                .build());
    }

    /**
     * Thêm tin nhắn hệ thống (không có người gửi, không tính vào số tin chưa đọc) và phát event
     * MESSAGE_CREATED (được đẩy realtime sau khi commit). Nội dung không chứa lý do nội bộ.
     */
    public ChatMessage appendSystemMessage(ChatConversation c, String systemEvent, String content) {
        ChatMessage message = messageRepository.save(ChatMessage.builder()
                .conversationId(c.getId())
                .senderType(MessageSenderType.SYSTEM)
                .messageType(ChatMessageType.SYSTEM)
                .systemEvent(systemEvent)
                .content(content)
                .build());
        updateLastMessage(c, message, null);
        events.publishEvent(new ChatMessageCreatedEvent(c.getId(), message.getId()));
        return message;
    }

    /** Cập nhật thông tin tin nhắn cuối để sắp xếp danh sách và hiển thị preview mà không cần truy vấn thêm. */
    public void updateLastMessage(ChatConversation c, ChatMessage message, UUID senderId) {
        c.setLastMessageId(message.getId());
        c.setLastMessageAt(message.getCreatedAt() != null ? message.getCreatedAt() : LocalDateTime.now().withNano(0));
        c.setLastMessageSenderId(senderId);
        c.setLastMessagePreview(preview(message));
    }

    public String preview(ChatMessage message) {
        if (StringUtils.hasText(message.getContent())) {
            String text = message.getContent().replaceAll("\\s+", " ").trim();
            return text.length() > PREVIEW_LENGTH ? text.substring(0, PREVIEW_LENGTH) + "…" : text;
        }
        return switch (message.getMessageType()) {
            case IMAGE -> "[Hình ảnh]";
            case VIDEO -> "[Video]";
            default -> "";
        };
    }

    /** Người dùng có đủ điều kiện nhận hội thoại không (kiểm tra từ DB tại thời điểm thực hiện, không dựa vào token). */
    public boolean isEligibleAgent(UUID userId) {
        return userId != null && lookupRepository.isSupportAgent(
                userId, UserStatus.ACTIVE, ChatPermissions.ADMIN_ROLE_NAME, SUPPORT_PERMISSIONS);
    }

    /** Tên hiển thị của nhân viên trong tin nhắn hệ thống (cùng định dạng khách hàng nhìn thấy). */
    public String staffDisplayName(User staff) {
        return staff != null && StringUtils.hasText(staff.getFullName())
                ? "Nhân viên hỗ trợ – " + staff.getFullName()
                : "Nhân viên hỗ trợ";
    }

    /** Thông tin đơn hàng/sản phẩm liên quan cho một nhóm hội thoại (2 truy vấn, tránh N+1). */
    public Extras loadExtras(Collection<ChatConversation> conversations) {
        Set<UUID> orderIds = conversations.stream().map(ChatConversation::getRelatedOrderId)
                .filter(Objects::nonNull).collect(Collectors.toSet());
        Set<Long> productIds = conversations.stream().map(ChatConversation::getRelatedProductId)
                .filter(Objects::nonNull).collect(Collectors.toSet());

        Map<UUID, ConversationResponse.RelatedOrder> orders = orderIds.isEmpty() ? Map.of()
                : lookupRepository.findOrdersByIds(orderIds).stream().collect(Collectors.toMap(
                Order::getId,
                o -> ConversationResponse.RelatedOrder.builder().id(o.getId()).orderCode(o.getOrderCode()).build(),
                (a, b) -> a));
        Map<Long, ConversationResponse.RelatedProduct> products = productIds.isEmpty() ? Map.of()
                : lookupRepository.findProductsByIds(productIds).stream().collect(Collectors.toMap(
                Product::getId,
                p -> ConversationResponse.RelatedProduct.builder().id(p.getId()).name(p.getName()).slug(p.getSlug()).build(),
                (a, b) -> a));
        return new Extras(orders, products);
    }

    public record Extras(
            Map<UUID, ConversationResponse.RelatedOrder> orders,
            Map<Long, ConversationResponse.RelatedProduct> products
    ) {
        public ConversationResponse.RelatedOrder order(ChatConversation c) {
            return c.getRelatedOrderId() == null ? null : orders.get(c.getRelatedOrderId());
        }

        public ConversationResponse.RelatedProduct product(ChatConversation c) {
            return c.getRelatedProductId() == null ? null : products.get(c.getRelatedProductId());
        }
    }
}
