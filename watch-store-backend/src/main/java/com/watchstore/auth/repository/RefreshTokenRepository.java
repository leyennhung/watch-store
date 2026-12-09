package com.watchstore.auth.repository;

import com.watchstore.auth.entity.RefreshToken;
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
public interface RefreshTokenRepository extends JpaRepository<RefreshToken, UUID> {
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT r FROM RefreshToken r WHERE r.tokenHash = :tokenHash")
    Optional<RefreshToken> findByTokenHashWithLock(@Param("tokenHash") String tokenHash);

    Optional<RefreshToken> findByTokenHash(String tokenHash);

    // Tìm tất cả token thuộc về cùng 1 token family để thu hồi toàn bộ khi bị tấn công
    List<RefreshToken> findByTokenFamilyId(UUID tokenFamilyId);

    // Tìm refresh token theo session
    List<RefreshToken> findBySession_Id(UUID sessionId);

    @Query("""
    SELECT DISTINCT r.session.id
    FROM RefreshToken r
    WHERE r.tokenFamilyId = :tokenFamilyId
    """)
    List<UUID> findSessionIdsByTokenFamilyId(@Param("tokenFamilyId") UUID tokenFamilyId);

    // Chỉ lấy Session ID theo Token Hash,
    @Query("""
    SELECT r.session.id
    FROM RefreshToken r
    WHERE r.tokenHash = :tokenHash
    """)
    Optional<UUID> findSessionIdByTokenHash(@Param("tokenHash") String tokenHash);
}