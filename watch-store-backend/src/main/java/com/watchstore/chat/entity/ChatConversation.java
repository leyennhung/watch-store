package com.watchstore.chat.entity;

import com.watchstore.chat.enums.ConversationStatus;
import com.watchstore.chat.enums.ConversationStatusConverter;
import com.watchstore.chat.enums.ConversationTopic;
import com.watchstore.user.entity.User;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Hội thoại hỗ trợ giữa một khách hàng và đội chăm sóc khách hàng (bảng chat_conversations, V17 + V46).
 *
 * Số tin chưa đọc được lưu theo "phía": phía khách hàng và phía hỗ trợ (đội hỗ trợ dùng chung
 * một trạng thái đã đọc). Các bộ đếm được cập nhật trong cùng transaction với việc lưu tin nhắn,
 * khi đã giữ khóa PESSIMISTIC_WRITE trên dòng hội thoại.
 */
@Entity
@Table(name = "chat_conversations")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ChatConversation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "customer_id", nullable = false)
    @JdbcTypeCode(SqlTypes.CHAR)
    private User customer;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "assigned_staff_id")
    @JdbcTypeCode(SqlTypes.CHAR)
    private User assignedStaff;

    @Convert(converter = ConversationStatusConverter.class)
    @Column(name = "status", nullable = false, length = 20)
    private ConversationStatus status;

    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(name = "topic", nullable = false, length = 20)
    @Builder.Default
    private ConversationTopic topic = ConversationTopic.OTHER;

    @JdbcTypeCode(SqlTypes.CHAR)
    @Column(name = "related_order_id", length = 36)
    private UUID relatedOrderId;

    @Column(name = "related_product_id")
    private Long relatedProductId;

    @Column(name = "last_message_id")
    private Long lastMessageId;

    @Column(name = "last_message_preview", length = 500)
    private String lastMessagePreview;

    @Column(name = "last_message_at")
    private LocalDateTime lastMessageAt;

    @JdbcTypeCode(SqlTypes.CHAR)
    @Column(name = "last_message_sender_id", length = 36)
    private UUID lastMessageSenderId;

    @Column(name = "customer_last_read_message_id")
    private Long customerLastReadMessageId;

    @Column(name = "support_last_read_message_id")
    private Long supportLastReadMessageId;

    @Column(name = "customer_unread_count", nullable = false)
    @Builder.Default
    private int customerUnreadCount = 0;

    @Column(name = "support_unread_count", nullable = false)
    @Builder.Default
    private int supportUnreadCount = 0;

    @Column(name = "assigned_at")
    private LocalDateTime assignedAt;

    @Column(name = "resolved_at")
    private LocalDateTime resolvedAt;

    @JdbcTypeCode(SqlTypes.CHAR)
    @Column(name = "resolved_by", length = 36)
    private UUID resolvedBy;

    @Column(name = "closed_at")
    private LocalDateTime closedAt;

    @JdbcTypeCode(SqlTypes.CHAR)
    @Column(name = "closed_by", length = 36)
    private UUID closedBy;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @PrePersist
    void onCreate() {
        LocalDateTime now = LocalDateTime.now().withNano(0);
        if (createdAt == null) {
            createdAt = now;
        }
        updatedAt = now;
    }

    @PreUpdate
    void onUpdate() {
        updatedAt = LocalDateTime.now().withNano(0);
    }

    /** ID khách hàng mà không cần khởi tạo proxy LAZY. */
    public UUID getCustomerId() {
        return customer == null ? null : customer.getId();
    }

    /** ID nhân viên phụ trách (có thể null) mà không cần khởi tạo proxy LAZY. */
    public UUID getAssignedStaffId() {
        return assignedStaff == null ? null : assignedStaff.getId();
    }
}
