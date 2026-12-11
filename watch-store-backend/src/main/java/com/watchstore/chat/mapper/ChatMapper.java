package com.watchstore.chat.mapper;

import com.watchstore.chat.dto.*;
import com.watchstore.chat.entity.ChatAttachment;
import com.watchstore.chat.entity.ChatConversation;
import com.watchstore.chat.entity.ChatMessage;
import com.watchstore.chat.enums.AttachmentStatus;
import com.watchstore.chat.enums.MessageSenderType;
import com.watchstore.user.entity.User;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;

import java.util.List;
import java.util.Objects;
import java.util.UUID;

/**
 * Chuyển entity chat sang DTO theo góc nhìn người xem. Không trả JPA entity ra ngoài.
 * Phải được gọi trong transaction (đọc quan hệ LAZY).
 */
@Component
public class ChatMapper {

    private static final String SUPPORT_PREFIX = "Nhân viên hỗ trợ – ";
    private static final String SUPPORT_FALLBACK = "Nhân viên hỗ trợ";

    public ChatMessageResponse toMessage(ChatMessage m, UUID customerId, ChatViewer viewer) {
        MessageSenderType senderType = resolveSenderType(m, customerId);
        boolean mine = viewer.userId() != null && Objects.equals(viewer.userId(), m.getSenderId());

        List<ChatAttachmentResponse> attachments = m.getAttachments() == null ? List.of() : m.getAttachments().stream()
                .filter(a -> a.getStatus() == AttachmentStatus.ATTACHED)
                .map(this::toAttachment)
                .toList();

        return ChatMessageResponse.builder()
                .id(m.getId())
                .conversationId(m.getConversationId())
                .clientMessageId(mine ? m.getClientMessageId() : null)
                .senderType(senderType)
                .sender(senderType == MessageSenderType.SYSTEM ? null : participant(m.getSender(), senderType, viewer))
                .mine(mine)
                .messageType(m.getMessageType())
                .content(m.getContent())
                .systemEvent(m.getSystemEvent())
                .attachments(attachments.isEmpty() ? null : attachments)
                .createdAt(m.getCreatedAt())
                .build();
    }

    public ChatAttachmentResponse toAttachment(ChatAttachment a) {
        return ChatAttachmentResponse.builder()
                .id(a.getId())
                .resourceType(a.getResourceType())
                .format(a.getFormat())
                .mimeType(a.getMimeType())
                .originalFilename(a.getOriginalFilename())
                .sizeBytes(a.getSizeBytes())
                .width(a.getWidth())
                .height(a.getHeight())
                .durationSeconds(a.getDurationSeconds())
                .status(a.getStatus())
                .build();
    }

    /**
     * @param extras thông tin đơn hàng/sản phẩm liên quan (có thể null)
     * @param allowedActions danh sách thao tác được phép (null nếu không cần)
     */
    public ConversationResponse toConversation(
            ChatConversation c,
            ChatViewer viewer,
            ConversationResponse.RelatedOrder relatedOrder,
            ConversationResponse.RelatedProduct relatedProduct,
            List<String> allowedActions
    ) {
        boolean customerView = viewer.customerView();
        User assignee = c.getAssignedStaff();

        ConversationResponse.ConversationResponseBuilder builder = ConversationResponse.builder()
                .id(c.getId())
                .status(c.getStatus())
                .topic(c.getTopic())
                .assignee(assignee == null ? null : participant(assignee, MessageSenderType.STAFF, viewer))
                .lastMessagePreview(c.getLastMessagePreview())
                .lastMessageAt(c.getLastMessageAt())
                .lastMessageId(c.getLastMessageId())
                .relatedOrder(relatedOrder)
                .relatedProduct(relatedProduct)
                .allowedActions(allowedActions)
                .createdAt(c.getCreatedAt())
                .assignedAt(c.getAssignedAt())
                .resolvedAt(c.getResolvedAt())
                .closedAt(c.getClosedAt());

        if (customerView) {
            builder.unreadCount(c.getCustomerUnreadCount())
                    .myLastReadMessageId(c.getCustomerLastReadMessageId())
                    .otherSideLastReadMessageId(c.getSupportLastReadMessageId());
        } else {
            User customer = c.getCustomer();
            builder.customer(ChatParticipantResponse.builder()
                            .id(customer.getId())
                            .displayName(StringUtils.hasText(customer.getFullName()) ? customer.getFullName() : customer.getEmail())
                            .email(customer.getEmail())
                            .avatarUrl(customer.getAvatarUrl())
                            .build())
                    .unreadCount(c.getSupportUnreadCount())
                    .myLastReadMessageId(c.getSupportLastReadMessageId())
                    .otherSideLastReadMessageId(c.getCustomerLastReadMessageId());
        }
        return builder.build();
    }

    /** Bản rút gọn chỉ gồm id và trạng thái (gửi cho người không còn quyền xem nội dung). */
    public ConversationResponse toConversationStub(ChatConversation c) {
        return ConversationResponse.builder()
                .id(c.getId())
                .status(c.getStatus())
                .build();
    }

    public ChatParticipantResponse participant(User user, MessageSenderType type, ChatViewer viewer) {
        if (user == null) {
            return null;
        }
        if (type == MessageSenderType.CUSTOMER) {
            return ChatParticipantResponse.builder()
                    .id(viewer.customerView() ? null : user.getId())
                    .displayName(StringUtils.hasText(user.getFullName()) ? user.getFullName() : "Khách hàng")
                    .avatarUrl(user.getAvatarUrl())
                    .build();
        }
        if (viewer.customerView()) {
            // Q8: khách hàng chỉ thấy "Nhân viên hỗ trợ – Tên hiển thị", không thấy id/email/SĐT.
            return ChatParticipantResponse.builder()
                    .displayName(StringUtils.hasText(user.getFullName())
                            ? SUPPORT_PREFIX + user.getFullName()
                            : SUPPORT_FALLBACK)
                    .avatarUrl(user.getAvatarUrl())
                    .build();
        }
        return ChatParticipantResponse.builder()
                .id(user.getId())
                .displayName(StringUtils.hasText(user.getFullName()) ? user.getFullName() : user.getEmail())
                .avatarUrl(user.getAvatarUrl())
                .build();
    }

    /** Dữ liệu cũ (trước V46) không có sender_type: suy ra từ người gửi. */
    public MessageSenderType resolveSenderType(ChatMessage m, UUID customerId) {
        if (m.getSenderType() != null) {
            return m.getSenderType();
        }
        if (m.getSenderId() == null) {
            return MessageSenderType.SYSTEM;
        }
        return Objects.equals(m.getSenderId(), customerId) ? MessageSenderType.CUSTOMER : MessageSenderType.STAFF;
    }
}
