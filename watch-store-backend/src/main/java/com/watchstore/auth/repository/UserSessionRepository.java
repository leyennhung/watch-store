package com.watchstore.auth.repository;

import com.watchstore.auth.entity.SessionStatus;
import com.watchstore.auth.entity.UserSession;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface UserSessionRepository extends JpaRepository<UserSession, UUID> {
    List<UserSession> findByUser_IdAndStatus(UUID userId, SessionStatus status);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT s FROM UserSession s WHERE s.id = :sessionId")
    Optional<UserSession> findByIdWithLock(
            @Param("sessionId") UUID sessionId
    );

    // 10 phiên đăng nhập gần nhất
    List<UserSession> findTop10ByUser_IdOrderByCreatedAtDesc(UUID userId);
}
