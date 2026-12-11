package com.watchstore.chat.repository;

import com.watchstore.chat.entity.ChatConversation;
import com.watchstore.chat.enums.ConversationStatus;
import jakarta.persistence.LockModeType;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ChatConversationRepository extends JpaRepository<ChatConversation, Long> {

    /**
     * Khóa dòng hội thoại (SELECT ... FOR UPDATE).
     * Mọi thao tác ghi (gửi tin, tiếp nhận, chuyển giao, đổi trạng thái, đánh dấu đã đọc)
     * đều khóa dòng này trước, nhờ đó các thao tác trên cùng một hội thoại được tuần tự hóa
     * (ví dụ hai nhân viên tiếp nhận cùng lúc chỉ một người thành công).
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT c FROM ChatConversation c WHERE c.id = :id")
    Optional<ChatConversation> findByIdForUpdate(@Param("id") Long id);

    @Query("""
            SELECT c FROM ChatConversation c
            JOIN FETCH c.customer
            LEFT JOIN FETCH c.assignedStaff
            WHERE c.id = :id
            """)
    Optional<ChatConversation> findDetailById(@Param("id") Long id);

    /** Hội thoại chưa đóng của khách hàng (tối đa một theo business rule). */
    @Query("""
            SELECT c FROM ChatConversation c
            JOIN FETCH c.customer
            LEFT JOIN FETCH c.assignedStaff
            WHERE c.customer.id = :customerId AND c.status <> :closed
            ORDER BY c.id DESC
            """)
    List<ChatConversation> findOpenByCustomer(
            @Param("customerId") UUID customerId,
            @Param("closed") ConversationStatus closed,
            Pageable pageable
    );

    /** Lịch sử hội thoại của khách hàng, keyset theo id giảm dần. */
    @Query("""
            SELECT c FROM ChatConversation c
            JOIN FETCH c.customer
            LEFT JOIN FETCH c.assignedStaff
            WHERE c.customer.id = :customerId
              AND (:cursorId IS NULL OR c.id < :cursorId)
            ORDER BY c.id DESC
            """)
    List<ChatConversation> findCustomerHistory(
            @Param("customerId") UUID customerId,
            @Param("cursorId") Long cursorId,
            Pageable pageable
    );

    /**
     * Danh sách hội thoại cho STAFF/ADMIN, keyset theo (last_message_at DESC, id DESC).
     *
     * @param restrictUserId nếu khác null: chỉ trả về hội thoại WAITING hoặc do người này phụ trách
     *                       (STAFF không có quyền CUSTOMER_SUPPORT_MANAGE).
     * @param assigneeMode   ALL | UNASSIGNED | USER
     */
    @Query("""
            SELECT c FROM ChatConversation c
            JOIN FETCH c.customer cu
            LEFT JOIN FETCH c.assignedStaff st
            WHERE (:status IS NULL OR c.status = :status)
              AND (:restrictUserId IS NULL OR c.status = :waiting OR st.id = :restrictUserId)
              AND (:assigneeMode = 'ALL'
                   OR (:assigneeMode = 'UNASSIGNED' AND st.id IS NULL)
                   OR (:assigneeMode = 'USER' AND st.id = :assigneeId))
              AND (:unreadOnly = false OR c.supportUnreadCount > 0)
              AND (:q IS NULL
                   OR LOWER(cu.fullName) LIKE :q ESCAPE '!'
                   OR LOWER(cu.email) LIKE :q ESCAPE '!'
                   OR EXISTS (SELECT o.id FROM Order o
                              WHERE o.id = c.relatedOrderId AND LOWER(o.orderCode) LIKE :q ESCAPE '!'))
              AND (:cursorAt IS NULL
                   OR c.lastMessageAt < :cursorAt
                   OR (c.lastMessageAt = :cursorAt AND c.id < :cursorId))
            ORDER BY c.lastMessageAt DESC, c.id DESC
            """)
    List<ChatConversation> searchForSupport(
            @Param("status") ConversationStatus status,
            @Param("waiting") ConversationStatus waiting,
            @Param("restrictUserId") UUID restrictUserId,
            @Param("assigneeMode") String assigneeMode,
            @Param("assigneeId") UUID assigneeId,
            @Param("unreadOnly") boolean unreadOnly,
            @Param("q") String q,
            @Param("cursorAt") LocalDateTime cursorAt,
            @Param("cursorId") Long cursorId,
            Pageable pageable
    );

    /** Đếm hội thoại theo trạng thái trong phạm vi được xem. */
    @Query("""
            SELECT c.status, COUNT(c) FROM ChatConversation c
            LEFT JOIN c.assignedStaff st
            WHERE (:restrictUserId IS NULL OR c.status = :waiting OR st.id = :restrictUserId)
            GROUP BY c.status
            """)
    List<Object[]> countByStatus(
            @Param("restrictUserId") UUID restrictUserId,
            @Param("waiting") ConversationStatus waiting
    );

    @Query("""
            SELECT COUNT(c) FROM ChatConversation c
            WHERE c.assignedStaff.id = :staffId AND c.status = :status
            """)
    long countAssigned(@Param("staffId") UUID staffId, @Param("status") ConversationStatus status);

    /** Tổng số tin khách gửi mà đội hỗ trợ chưa đọc, trong phạm vi được xem. */
    @Query("""
            SELECT COALESCE(SUM(c.supportUnreadCount), 0) FROM ChatConversation c
            LEFT JOIN c.assignedStaff st
            WHERE c.status IN :statuses
              AND (:restrictUserId IS NULL OR c.status = :waiting OR st.id = :restrictUserId)
            """)
    long sumSupportUnread(
            @Param("statuses") List<ConversationStatus> statuses,
            @Param("restrictUserId") UUID restrictUserId,
            @Param("waiting") ConversationStatus waiting
    );

    /** Hội thoại RESOLVED quá hạn cần tự đóng. */
    @Query("""
            SELECT c.id FROM ChatConversation c
            WHERE c.status = :resolved AND c.resolvedAt <= :cutoff
            ORDER BY c.resolvedAt ASC
            """)
    List<Long> findResolvedBefore(
            @Param("resolved") ConversationStatus resolved,
            @Param("cutoff") LocalDateTime cutoff,
            Pageable pageable
    );
}
