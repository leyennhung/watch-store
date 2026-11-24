package com.watchstore.chat.repository;

import com.watchstore.chat.entity.Conversation;
import com.watchstore.chat.entity.ConversationStatus;
import com.watchstore.user.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface ConversationRepository extends JpaRepository<Conversation, Long>, JpaSpecificationExecutor<Conversation> {

    /**
     * Tìm hội thoại đang mở (WAITING hoặc ACTIVE) của khách hàng
     */
    Optional<Conversation> findFirstByCustomer_IdAndStatusInOrderByCreatedAtDesc(
            UUID customerId,
            Collection<ConversationStatus> statuses
    );

    /**
     * Lấy danh sách hội thoại theo trạng thái
     */
    List<Conversation> findByStatusOrderByLastMessageAtDesc(ConversationStatus status);

    /**
     * Lấy danh sách hội thoại được phân công cho nhân viên
     */
    List<Conversation> findByAssignedStaff_IdAndStatusOrderByLastMessageAtDesc(
            UUID staffId,
            ConversationStatus status
    );

    /**
     * Lấy toàn bộ hội thoại được phân công cho nhân viên (bất kể trạng thái)
     */
    List<Conversation> findByAssignedStaff_IdOrderByLastMessageAtDesc(UUID staffId);

    /**
     * Tiếp nhận hội thoại có điều kiện (Concurrency-safe).
     * Chỉ tiếp nhận thành công khi hội thoại chưa có ai nhận và đang ở trạng thái WAITING.
     * Trả về số dòng cập nhật (1 = thành công, 0 = đã bị nhân viên khác nhận trước).
     */
    @Modifying
    @Query("UPDATE Conversation c SET c.assignedStaff = :staff, c.status = com.watchstore.chat.entity.ConversationStatus.ACTIVE, c.updatedAt = :now " +
            "WHERE c.id = :id AND c.assignedStaff IS NULL AND c.status = com.watchstore.chat.entity.ConversationStatus.WAITING")
    int claimConversation(
            @Param("id") Long id,
            @Param("staff") User staff,
            @Param("now") LocalDateTime now
    );
}
