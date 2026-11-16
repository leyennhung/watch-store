package com.watchstore.auth.repository;

import com.watchstore.auth.entity.SessionStatus;
import com.watchstore.auth.entity.UserSession;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface UserSessionRepository extends JpaRepository<UserSession, UUID> {
    List<UserSession> findByUser_IdAndStatus(UUID userId, SessionStatus status);
}
