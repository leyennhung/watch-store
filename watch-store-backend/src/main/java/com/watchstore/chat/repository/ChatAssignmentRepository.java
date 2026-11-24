package com.watchstore.chat.repository;

import com.watchstore.chat.entity.ChatAssignment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ChatAssignmentRepository extends JpaRepository<ChatAssignment, Long> {

    /**
     * Lấy lịch sử phân công của một hội thoại
     */
    List<ChatAssignment> findByConversation_IdOrderByAssignedAtDesc(Long conversationId);
}
