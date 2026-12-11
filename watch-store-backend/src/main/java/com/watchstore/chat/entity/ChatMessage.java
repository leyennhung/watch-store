package com.watchstore.chat.entity;

import com.watchstore.chat.enums.ChatMessageType;
import com.watchstore.chat.enums.MessageSenderType;
import com.watchstore.user.entity.User;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

/**
 * Tin nhắn trong hội thoại (bảng chat_messages).
 *
 * Thứ tự hiển thị luôn dựa trên {@code id} (AUTO_INCREMENT) thay vì {@code created_at}
 * (chỉ chính xác tới giây). Vì dòng hội thoại bị khóa trước khi insert tin nhắn, thứ tự id
 * trong cùng một hội thoại trùng với thứ tự commit.
 */
@Entity
@Table(name = "chat_messages")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ChatMessage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "conversation_id", nullable = false)
    private Long conversationId;

    /** NULL đối với tin nhắn hệ thống. */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "sender_id")
    @JdbcTypeCode(SqlTypes.CHAR)
    private User sender;

    /** NULL đối với dữ liệu cũ (trước V46); khi đọc sẽ được suy ra từ người gửi. */
    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(name = "sender_type", length = 20)
    private MessageSenderType senderType;

    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(name = "message_type", nullable = false, length = 20)
    private ChatMessageType messageType;

    @Column(name = "content", columnDefinition = "TEXT")
    private String content;

    @Column(name = "client_message_id", length = 100)
    private String clientMessageId;

    @Column(name = "system_event", length = 40)
    private String systemEvent;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @OneToMany(mappedBy = "message", fetch = FetchType.LAZY)
    @OrderBy("sortOrder ASC")
    @Builder.Default
    private List<ChatAttachment> attachments = new ArrayList<>();

    @PrePersist
    void onCreate() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now().withNano(0);
        }
    }

    public UUID getSenderId() {
        return sender == null ? null : sender.getId();
    }
}
