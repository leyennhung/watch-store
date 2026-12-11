package com.watchstore.chat.repository;

import com.watchstore.chat.entity.ChatMessage;
import com.watchstore.chat.enums.MessageSenderType;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ChatMessageRepository extends JpaRepository<ChatMessage, Long> {

    @Query("""
            SELECT m FROM ChatMessage m
            LEFT JOIN FETCH m.sender
            WHERE m.id = :id
            """)
    Optional<ChatMessage> findWithSenderById(@Param("id") Long id);

    /** Tìm tin nhắn đã lưu theo khóa idempotency (người gửi + clientMessageId). */
    @Query("""
            SELECT m FROM ChatMessage m
            LEFT JOIN FETCH m.sender s
            WHERE s.id = :senderId AND m.clientMessageId = :clientMessageId
            """)
    List<ChatMessage> findBySenderAndClientMessageId(
            @Param("senderId") UUID senderId,
            @Param("clientMessageId") String clientMessageId
    );

    /** Trang tin nhắn cũ hơn {@code beforeId} (id giảm dần; service đảo lại thành tăng dần). */
    @Query("""
            SELECT m FROM ChatMessage m
            LEFT JOIN FETCH m.sender
            WHERE m.conversationId = :conversationId
              AND (:beforeId IS NULL OR m.id < :beforeId)
            ORDER BY m.id DESC
            """)
    List<ChatMessage> findPageBefore(
            @Param("conversationId") Long conversationId,
            @Param("beforeId") Long beforeId,
            Pageable pageable
    );

    /** Trang tin nhắn mới hơn {@code afterId} (dùng để đồng bộ sau khi reconnect). */
    @Query("""
            SELECT m FROM ChatMessage m
            LEFT JOIN FETCH m.sender
            WHERE m.conversationId = :conversationId AND m.id > :afterId
            ORDER BY m.id ASC
            """)
    List<ChatMessage> findPageAfter(
            @Param("conversationId") Long conversationId,
            @Param("afterId") Long afterId,
            Pageable pageable
    );

    /**
     * Số tin của phía hỗ trợ mà khách chưa đọc.
     * Dữ liệu cũ (sender_type NULL) được nhận diện theo người gửi khác khách hàng.
     */
    @Query("""
            SELECT COUNT(m) FROM ChatMessage m
            LEFT JOIN m.sender s
            WHERE m.conversationId = :conversationId
              AND m.id > :afterId
              AND (m.senderType IN :supportTypes
                   OR (m.senderType IS NULL AND s.id IS NOT NULL AND s.id <> :customerId))
            """)
    long countSupportMessagesAfter(
            @Param("conversationId") Long conversationId,
            @Param("afterId") Long afterId,
            @Param("supportTypes") List<MessageSenderType> supportTypes,
            @Param("customerId") UUID customerId
    );

    /** Số tin của khách mà phía hỗ trợ chưa đọc. */
    @Query("""
            SELECT COUNT(m) FROM ChatMessage m
            LEFT JOIN m.sender s
            WHERE m.conversationId = :conversationId
              AND m.id > :afterId
              AND (m.senderType = :customerType
                   OR (m.senderType IS NULL AND s.id = :customerId))
            """)
    long countCustomerMessagesAfter(
            @Param("conversationId") Long conversationId,
            @Param("afterId") Long afterId,
            @Param("customerType") MessageSenderType customerType,
            @Param("customerId") UUID customerId
    );
}
