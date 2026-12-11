package com.watchstore.chat.entity;

import com.watchstore.chat.enums.ConversationStatus;
import com.watchstore.chat.enums.ConversationStatusConverter;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.LocalDateTime;
import java.util.UUID;

/** Lịch sử chuyển trạng thái hội thoại (bảng chat_status_history, V46). */
@Entity
@Table(name = "chat_status_history")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ChatStatusHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "conversation_id", nullable = false)
    private Long conversationId;

    @Convert(converter = ConversationStatusConverter.class)
    @Column(name = "from_status", length = 20)
    private ConversationStatus fromStatus;

    @Convert(converter = ConversationStatusConverter.class)
    @Column(name = "to_status", nullable = false, length = 20)
    private ConversationStatus toStatus;

    /** NULL khi do hệ thống thực hiện (ví dụ tự đóng sau 72 giờ). */
    @JdbcTypeCode(SqlTypes.CHAR)
    @Column(name = "changed_by", length = 36)
    private UUID changedBy;

    @Column(name = "reason", length = 255)
    private String reason;

    @Column(name = "changed_at", nullable = false)
    private LocalDateTime changedAt;

    @PrePersist
    void onCreate() {
        if (changedAt == null) {
            changedAt = LocalDateTime.now().withNano(0);
        }
    }
}
