package com.watchstore.auth.service;

import com.watchstore.auth.dto.request.ForgotPasswordRequest;
import com.watchstore.auth.dto.request.ResetPasswordWithTokenRequest;
import com.watchstore.auth.dto.request.VerifyOtpRequest;
import com.watchstore.auth.dto.response.VerifyOtpResponse;
import com.watchstore.auth.entity.PasswordResetToken;
import com.watchstore.auth.repository.*;
import com.watchstore.common.exception.AppException;
import com.watchstore.common.exception.ErrorCode;
import com.watchstore.role.repository.RoleRepository;
import com.watchstore.security.jwt.JwtService;
import com.watchstore.security.service.AuthCacheService;
import com.watchstore.user.entity.User;
import com.watchstore.user.entity.UserStatus;
import com.watchstore.user.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.LocalDateTime;
import java.util.HexFormat;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

/**
 * Luồng quên mật khẩu bằng OTP (#3).
 */
@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class AuthServicePasswordResetOtpTest {

    private static final String EMAIL = "khach@watchstore.vn";

    @Mock private UserRepository userRepository;
    @Mock private RoleRepository roleRepository;
    @Mock private EmailVerificationTokenRepository emailVerificationTokenRepository;
    @Mock private PasswordEncoder passwordEncoder;
    @Mock private UserSessionRepository userSessionRepository;
    @Mock private RefreshTokenRepository refreshTokenRepository;
    @Mock private JwtService jwtService;
    @Mock private SecurityEventRepository securityEventRepository;
    @Mock private SecurityAuditService securityAuditService;
    @Mock private EmailService emailService;
    @Mock private PasswordResetTokenRepository passwordResetTokenRepository;
    @Mock private AuthCacheService authCacheService;
    @Mock private RefreshTokenRotationService refreshTokenRotationService;

    @InjectMocks private AuthService authService;

    private User user;

    @BeforeEach
    void setUp() {
        user = User.builder()
                .id(UUID.randomUUID())
                .email(EMAIL)
                .passwordHash("old-hash")
                .fullName("Khách Hàng")
                .status(UserStatus.ACTIVE)
                .authVersion(0L)
                .build();
        when(userRepository.findByEmail(EMAIL)).thenReturn(Optional.of(user));
        when(passwordResetTokenRepository.findFirstByUser_IdOrderByCreatedAtDesc(any()))
                .thenReturn(Optional.empty());
    }

    private static String sha256(String data) throws Exception {
        byte[] hash = MessageDigest.getInstance("SHA-256").digest(data.getBytes(StandardCharsets.UTF_8));
        return HexFormat.of().formatHex(hash);
    }

    private PasswordResetToken pendingOtp(String otp, int failedAttempts) throws Exception {
        return PasswordResetToken.builder()
                .id(UUID.randomUUID())
                .user(user)
                .otpHash(sha256(user.getId() + ":" + otp))
                .failedAttempts(failedAttempts)
                .expiresAt(LocalDateTime.now().plusMinutes(5))
                .createdAt(LocalDateTime.now())
                .build();
    }

    private void givenPending(PasswordResetToken token) {
        when(passwordResetTokenRepository
                .findFirstByUser_IdAndUsedAtIsNullAndOtpVerifiedAtIsNullOrderByCreatedAtDesc(user.getId()))
                .thenReturn(Optional.ofNullable(token));
    }

    private VerifyOtpRequest otpRequest(String otp) {
        return new VerifyOtpRequest(EMAIL, otp);
    }

    // ===================== GỬI OTP =====================

    @Test
    @DisplayName("Gửi OTP: hủy OTP cũ, OTP 6 số được băm kèm userId, hạn 5 phút, gửi email")
    void sendOtp_hashesWithUserId_andInvalidatesPrevious() throws Exception {
        authService.sendPasswordResetOtp(new ForgotPasswordRequest(EMAIL));

        verify(passwordResetTokenRepository).invalidatePending(eq(user.getId()), any());

        ArgumentCaptor<PasswordResetToken> saved = ArgumentCaptor.forClass(PasswordResetToken.class);
        verify(passwordResetTokenRepository).save(saved.capture());

        ArgumentCaptor<String> otp = ArgumentCaptor.forClass(String.class);
        verify(emailService).sendResetPasswordOtpEmail(eq(EMAIL), anyString(), otp.capture());

        assertThat(otp.getValue()).matches("\\d{6}");
        assertThat(saved.getValue().getOtpHash()).isEqualTo(sha256(user.getId() + ":" + otp.getValue()));
        assertThat(saved.getValue().getExpiresAt())
                .isBetween(LocalDateTime.now().plusMinutes(4), LocalDateTime.now().plusMinutes(5).plusSeconds(1));
    }

    @Test
    @DisplayName("Gửi OTP lần 2 trong 60 giây: không tạo OTP mới, không gửi email")
    void sendOtp_withinCooldown_isIgnored() {
        PasswordResetToken recent = PasswordResetToken.builder()
                .user(user).createdAt(LocalDateTime.now().minusSeconds(20)).build();
        when(passwordResetTokenRepository.findFirstByUser_IdOrderByCreatedAtDesc(user.getId()))
                .thenReturn(Optional.of(recent));

        authService.sendPasswordResetOtp(new ForgotPasswordRequest(EMAIL));

        verify(passwordResetTokenRepository, never()).save(any());
        verifyNoInteractions(emailService);
    }

    @Test
    @DisplayName("Gửi OTP cho email không tồn tại: im lặng, không lộ thông tin")
    void sendOtp_unknownEmail_isSilent() {
        when(userRepository.findByEmail("x@y.vn")).thenReturn(Optional.empty());

        authService.sendPasswordResetOtp(new ForgotPasswordRequest("x@y.vn"));

        verify(passwordResetTokenRepository, never()).save(any());
        verifyNoInteractions(emailService);
    }

    // ===================== XÁC THỰC OTP =====================

    @Test
    @DisplayName("OTP đúng: đánh dấu đã xác thực, trả reset token, hạn 10 phút")
    void verifyOtp_correct_marksVerified() throws Exception {
        PasswordResetToken token = pendingOtp("123456", 0);
        givenPending(token);

        VerifyOtpResponse response = authService.verifyPasswordResetOtp(otpRequest("123456"));

        assertThat(response.getResetToken()).isNotBlank();
        assertThat(token.getOtpVerifiedAt()).isNotNull();
        assertThat(token.getResetTokenHash()).isEqualTo(sha256(response.getResetToken()));
        assertThat(token.getExpiresAt()).isBefore(LocalDateTime.now().plusMinutes(10).plusSeconds(1));
    }

    @Test
    @DisplayName("Lỗi #3: OTP đã xác thực không thể xác thực lại (repository không còn trả về)")
    void verifyOtp_secondTime_isRejected() throws Exception {
        PasswordResetToken token = pendingOtp("123456", 0);
        givenPending(token);
        authService.verifyPasswordResetOtp(otpRequest("123456"));

        // Lần 2: truy vấn chỉ lấy bản ghi otpVerifiedAt IS NULL -> không còn
        givenPending(null);
        AppException ex = assertThrows(AppException.class,
                () -> authService.verifyPasswordResetOtp(otpRequest("123456")));

        assertThat(ex.getErrorCode()).isEqualTo(ErrorCode.INVALID_TOKEN);
    }

    @Test
    @DisplayName("OTP sai: tăng bộ đếm, chưa hủy OTP")
    void verifyOtp_wrong_incrementsAttempts() throws Exception {
        PasswordResetToken token = pendingOtp("123456", 0);
        givenPending(token);

        AppException ex = assertThrows(AppException.class,
                () -> authService.verifyPasswordResetOtp(otpRequest("000000")));

        assertThat(ex.getErrorCode()).isEqualTo(ErrorCode.INVALID_TOKEN);
        assertThat(token.getFailedAttempts()).isEqualTo(1);
        assertThat(token.getUsedAt()).isNull();
        assertThat(token.getOtpVerifiedAt()).isNull();
    }

    @Test
    @DisplayName("Sai OTP lần thứ 5: OTP bị hủy (usedAt được đặt)")
    void verifyOtp_fifthWrong_invalidatesOtp() throws Exception {
        PasswordResetToken token = pendingOtp("123456", 4);
        givenPending(token);

        assertThrows(AppException.class, () -> authService.verifyPasswordResetOtp(otpRequest("000000")));

        assertThat(token.getFailedAttempts()).isEqualTo(5);
        assertThat(token.getUsedAt()).isNotNull();
    }

    @Test
    @DisplayName("Đã sai 5 lần: kể cả nhập đúng cũng bị từ chối (TOO_MANY_REQUESTS)")
    void verifyOtp_afterMaxAttempts_rejectsEvenCorrectCode() throws Exception {
        PasswordResetToken token = pendingOtp("123456", 5);
        givenPending(token);

        AppException ex = assertThrows(AppException.class,
                () -> authService.verifyPasswordResetOtp(otpRequest("123456")));

        assertThat(ex.getErrorCode()).isEqualTo(ErrorCode.TOO_MANY_REQUESTS);
        assertThat(token.getOtpVerifiedAt()).isNull();
    }

    @Test
    @DisplayName("OTP hết hạn: EXPIRED_TOKEN")
    void verifyOtp_expired() throws Exception {
        PasswordResetToken token = pendingOtp("123456", 0);
        token.setExpiresAt(LocalDateTime.now().minusSeconds(1));
        givenPending(token);

        AppException ex = assertThrows(AppException.class,
                () -> authService.verifyPasswordResetOtp(otpRequest("123456")));

        assertThat(ex.getErrorCode()).isEqualTo(ErrorCode.EXPIRED_TOKEN);
    }

    @Test
    @DisplayName("OTP của user khác (cùng 6 số) không khớp với user này")
    void verifyOtp_hashIsBoundToUser() throws Exception {
        PasswordResetToken token = pendingOtp("123456", 0);
        token.setOtpHash(sha256(UUID.randomUUID() + ":123456")); // hash của user khác
        givenPending(token);

        assertThrows(AppException.class, () -> authService.verifyPasswordResetOtp(otpRequest("123456")));
        assertThat(token.getFailedAttempts()).isEqualTo(1);
    }

    @Test
    @DisplayName("Số lần sai được commit dù ném lỗi: @Transactional(noRollbackFor = AppException)")
    void verifyOtp_doesNotRollbackOnAppException() throws Exception {
        Transactional tx = AuthService.class
                .getMethod("verifyPasswordResetOtp", VerifyOtpRequest.class)
                .getAnnotation(Transactional.class);

        assertThat(tx).isNotNull();
        assertThat(tx.noRollbackFor()).contains(AppException.class);
    }

    // ===================== ĐẶT LẠI MẬT KHẨU =====================

    @Test
    @DisplayName("Reset token mà OTP chưa xác thực: bị từ chối")
    void reset_requiresVerifiedOtp() throws Exception {
        PasswordResetToken token = pendingOtp("123456", 0);
        token.setResetTokenHash(sha256("reset-token"));
        when(passwordResetTokenRepository.findByResetTokenHashForUpdate(sha256("reset-token")))
                .thenReturn(Optional.of(token));

        AppException ex = assertThrows(AppException.class, () -> authService.resetPasswordWithToken(
                new ResetPasswordWithTokenRequest("reset-token", "NewPass@123")));

        assertThat(ex.getErrorCode()).isEqualTo(ErrorCode.INVALID_TOKEN);
        verify(securityAuditService, never()).revokeAllSessions(any(User.class), anyString());
    }

    @Test
    @DisplayName("Reset hợp lệ: đổi mật khẩu, đánh dấu đã dùng, thu hồi mọi phiên")
    void reset_success() throws Exception {
        PasswordResetToken token = pendingOtp("123456", 0);
        token.setOtpVerifiedAt(LocalDateTime.now());
        token.setExpiresAt(LocalDateTime.now().plusMinutes(10));
        when(passwordResetTokenRepository.findByResetTokenHashForUpdate(sha256("reset-token")))
                .thenReturn(Optional.of(token));
        when(passwordEncoder.encode("NewPass@123")).thenReturn("new-hash");

        authService.resetPasswordWithToken(new ResetPasswordWithTokenRequest("reset-token", "NewPass@123"));

        assertThat(user.getPasswordHash()).isEqualTo("new-hash");
        assertThat(token.getUsedAt()).isNotNull();
        verify(securityAuditService).revokeAllSessions(same(user), anyString());
    }

    @Test
    @DisplayName("Reset token đã dùng: không cho dùng lần 2")
    void reset_tokenUsedTwice_isRejected() throws Exception {
        PasswordResetToken token = pendingOtp("123456", 0);
        token.setOtpVerifiedAt(LocalDateTime.now());
        token.setUsedAt(LocalDateTime.now());
        token.setExpiresAt(LocalDateTime.now().plusMinutes(10));
        when(passwordResetTokenRepository.findByResetTokenHashForUpdate(sha256("reset-token")))
                .thenReturn(Optional.of(token));

        assertThrows(AppException.class, () -> authService.resetPasswordWithToken(
                new ResetPasswordWithTokenRequest("reset-token", "NewPass@123")));
    }
}
