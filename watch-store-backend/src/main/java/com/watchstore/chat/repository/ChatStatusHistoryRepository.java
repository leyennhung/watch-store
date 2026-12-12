package com.watchstore.chat.repository;

import com.watchstore.chat.entity.ChatStatusHistory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ChatStatusHistoryRepository extends JpaRepository<ChatStatusHistory, Long> {

    List<ChatStatusHistory> findByConversationIdOrderByChangedAtAscIdAsc(Long conversationId);
}
