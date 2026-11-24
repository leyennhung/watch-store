package com.watchstore.chat.repository;

import com.watchstore.chat.entity.ChatMessage;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ChatMessageRepository extends JpaRepository<ChatMessage, Long> {

    /**
     * Lấy lịch sử tin nhắn trong hội thoại phân trang (mới nhất trước)
     */
    Page<ChatMessage> findByConversation_IdOrderByCreatedAtDesc(Long conversationId, Pageable pageable);

    /**
     * Kiểm tra tin nhắn trùng lặp theo clientMessageId
     */
    Optional<ChatMessage> findByConversation_IdAndClientMessageId(Long conversationId, String clientMessageId);
}
