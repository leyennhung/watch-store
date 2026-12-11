package com.watchstore.chat.entity;

import com.watchstore.chat.enums.AssignmentAction;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.LocalDateTime;
import java.util.UUID;

/** Lịch sử tiếp nhận / phân công / chuyển giao / trả về hàng chờ (bảng chat_assignments). */
@Entity
@Table(name = "chat_assignments")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ChatAssignment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "conversation_id", nullable = false)
    private Long conversationId;

    @JdbcTypeCode(SqlTypes.CHAR)
    @Column(name = "previous_staff_id", length = 36)
    private UUID previousStaffId;

    /** NULL khi hội thoại được trả về hàng chờ. */
    @JdbcTypeCode(SqlTypes.CHAR)
    @Column(name = "new_staff_id", length = 36)
    private UUID newStaffId;

    @JdbcTypeCode(SqlTypes.CHAR)
    @Column(name = "assigned_by", nullable = false, length = 36)
    private UUID assignedBy;

    /** NULL đối với dữ liệu cũ (trước V46). */
    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(name = "action", length = 20)
    private AssignmentAction action;

    @Column(name = "reason", length = 255)
    private String reason;

    @Column(name = "assigned_at", nullable = false)
    private LocalDateTime assignedAt;

    @PrePersist
    void onCreate() {
        if (assignedAt == null) {
            assignedAt = LocalDateTime.now().withNano(0);
        }
    }
}
