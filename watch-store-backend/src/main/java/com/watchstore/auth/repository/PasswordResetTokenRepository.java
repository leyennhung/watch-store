package com.watchstore.auth.repository;

import com.watchstore.auth.entity.PasswordResetToken;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface PasswordResetTokenRepository extends JpaRepository<PasswordResetToken, UUID> {

    // Tìm bản ghi theo mã Hash OTP 6 số
    Optional<PasswordResetToken> findByOtpHash(String otpHash);

    // Tìm bản ghi theo mã Hash của Reset Token
    Optional<PasswordResetToken> findByResetTokenHash(String resetTokenHash);
}