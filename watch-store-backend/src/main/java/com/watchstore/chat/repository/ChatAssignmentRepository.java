package com.watchstore.chat.repository;

import com.watchstore.chat.entity.ChatAssignment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ChatAssignmentRepository extends JpaRepository<ChatAssignment, Long> {

    List<ChatAssignment> findByConversationIdOrderByAssignedAtAscIdAsc(Long conversationId);
}
