package com.watchstore.auth.repository;

import com.watchstore.auth.entity.PasswordResetToken;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface PasswordResetTokenRepository extends JpaRepository<PasswordResetToken, UUID> {

    // OTP đang chờ xác thực mới nhất của user (khóa để đếm số lần nhập sai chính xác)
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<PasswordResetToken> findFirstByUser_IdAndUsedAtIsNullAndOtpVerifiedAtIsNullOrderByCreatedAtDesc(UUID userId);

    // Bản ghi gần nhất của user (dùng cho cooldown gửi lại OTP)
    Optional<PasswordResetToken> findFirstByUser_IdOrderByCreatedAtDesc(UUID userId);

    // Vô hiệu hóa mọi OTP / reset token còn treo của user
    @Modifying(flushAutomatically = true, clearAutomatically = true)
    @Query("UPDATE PasswordResetToken t SET t.usedAt = :now WHERE t.user.id = :userId AND t.usedAt IS NULL")
    int invalidatePending(@Param("userId") UUID userId, @Param("now") LocalDateTime now);

    // Tìm bản ghi theo mã Hash của Reset Token
    Optional<PasswordResetToken> findByResetTokenHash(String resetTokenHash);

    // Tìm và khóa bản ghi theo Reset Token (chống dùng 2 lần song song)
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT t FROM PasswordResetToken t WHERE t.resetTokenHash = :hash")
    Optional<PasswordResetToken> findByResetTokenHashForUpdate(@Param("hash") String hash);
}
