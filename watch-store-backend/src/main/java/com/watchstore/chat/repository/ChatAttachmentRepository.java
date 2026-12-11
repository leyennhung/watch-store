package com.watchstore.chat.repository;

import com.watchstore.chat.entity.ChatAttachment;
import com.watchstore.chat.enums.AttachmentStatus;
import jakarta.persistence.LockModeType;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ChatAttachmentRepository extends JpaRepository<ChatAttachment, Long> {

    /**
     * Khóa các tệp đính kèm khi gắn vào tin nhắn.
     * Kết hợp với điều kiện status = PENDING, hai request dùng cùng một tệp sẽ bị tuần tự hóa
     * và chỉ request đầu tiên gắn được; job dọn dẹp cũng không thể đánh dấu EXPIRED cùng lúc.
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
            SELECT a FROM ChatAttachment a
            WHERE a.id IN :ids AND a.conversationId = :conversationId
            ORDER BY a.id
            """)
    List<ChatAttachment> findForUpdate(
            @Param("ids") Collection<Long> ids,
            @Param("conversationId") Long conversationId
    );

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT a FROM ChatAttachment a WHERE a.id = :id")
    Optional<ChatAttachment> findByIdForUpdate(@Param("id") Long id);

    @Query("""
            SELECT a FROM ChatAttachment a
            LEFT JOIN FETCH a.message
            WHERE a.id IN :ids AND a.conversationId = :conversationId
            """)
    List<ChatAttachment> findForAccess(
            @Param("ids") Collection<Long> ids,
            @Param("conversationId") Long conversationId
    );

    long countByConversationIdAndUploadedByAndStatus(Long conversationId, UUID uploadedBy, AttachmentStatus status);

    @Query("""
            SELECT a.id FROM ChatAttachment a
            WHERE a.status = :pending AND a.expiresAt < :now
            ORDER BY a.id
            """)
    List<Long> findExpiredPendingIds(
            @Param("pending") AttachmentStatus pending,
            @Param("now") LocalDateTime now,
            Pageable pageable
    );

    @Query("""
            SELECT a FROM ChatAttachment a
            WHERE a.status = :expired AND a.cloudinaryDeletedAt IS NULL
            ORDER BY a.id
            """)
    List<ChatAttachment> findUndeletedExpired(
            @Param("expired") AttachmentStatus expired,
            Pageable pageable
    );

    /**
     * Đánh dấu EXPIRED có điều kiện (chỉ khi vẫn đang PENDING).
     * UPDATE này lấy khóa dòng, nên không thể xảy ra đồng thời với việc gắn tệp vào tin nhắn.
     *
     * @return 1 nếu đánh dấu thành công, 0 nếu tệp đã được gắn hoặc đã hết hạn trước đó.
     */
    @Modifying(flushAutomatically = true, clearAutomatically = true)
    @Query("""
            UPDATE ChatAttachment a
            SET a.status = :expired, a.updatedAt = :now
            WHERE a.id = :id AND a.status = :pending
            """)
    int markExpiredIfPending(
            @Param("id") Long id,
            @Param("pending") AttachmentStatus pending,
            @Param("expired") AttachmentStatus expired,
            @Param("now") LocalDateTime now
    );

    @Modifying(flushAutomatically = true, clearAutomatically = true)
    @Query("""
            UPDATE ChatAttachment a
            SET a.cloudinaryDeletedAt = :now, a.updatedAt = :now
            WHERE a.id = :id
            """)
    int markCloudinaryDeleted(@Param("id") Long id, @Param("now") LocalDateTime now);
}
