package com.watchstore.auth.service;

import com.watchstore.auth.dto.request.*;
import com.watchstore.auth.dto.response.LoginResponse;
import com.watchstore.auth.dto.response.RegisterResponse;
import com.watchstore.auth.dto.response.VerifyOtpResponse;
import com.watchstore.auth.entity.*;
import com.watchstore.auth.repository.*;
import com.watchstore.common.exception.AppException;
import com.watchstore.common.exception.ErrorCode;
import com.watchstore.security.entity.SecurityEvent;
import com.watchstore.security.jwt.JwtService;
import com.watchstore.security.service.AuthCacheService;
import com.watchstore.user.entity.*;
import com.watchstore.role.entity.*;
import com.watchstore.role.repository.RoleRepository;
import com.watchstore.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.security.crypto.password.PasswordEncoder;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;
@Slf4j
@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final EmailVerificationTokenRepository emailVerificationTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final UserSessionRepository userSessionRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final JwtService jwtService;
    private final SecurityEventRepository securityEventRepository;
    private final SecurityAuditService securityAuditService;
    private final EmailService emailService;
    private final PasswordResetTokenRepository passwordResetTokenRepository;
    private final AuthCacheService authCacheService;

    private static final int MAX_FAILED_ATTEMPTS = 5;

    @Transactional
    public RegisterResponse register(RegisterRequest request) {
        // 1. Kiểm tra Email trùng lặp
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new AppException(ErrorCode.EMAIL_ALREADY_EXISTS);
        }

        // 2. Lấy Role mặc định CUSTOMER
        Role defaultRole = roleRepository.findByName("CUSTOMER")
                .orElseThrow(() -> new AppException(ErrorCode.INTERNAL_SERVER_ERROR, "Role CUSTOMER chưa được khởi tạo"));

        LocalDateTime now = LocalDateTime.now();

        // 3. Tạo Entity User & Gán thời gian thủ công
        User user = User.builder()
                .email(request.getEmail())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .fullName(request.getFullName())
                .phone(request.getPhone())
                .status(UserStatus.PENDING_VERIFICATION)
                .emailVerified(false)
                .authVersion(0L)
                .mfaEnabled(false)
                .failedLoginAttempts(0)
                .roles(Set.of(defaultRole))
                .createdAt(now)
                .updatedAt(now)
                .build();

        User savedUser = userRepository.save(user);

        // 4. Sinh Token xác nhận Email (Plaintext cho Client, Hash để lưu DB)
        String rawToken = UUID.randomUUID().toString();
        String tokenHash = hashSha256(rawToken);

        EmailVerificationToken verificationToken = EmailVerificationToken.builder()
                .user(savedUser)
                .tokenHash(tokenHash)
                .expiresAt(now.plusHours(24)) // Hạn 24h
                .createdAt(now)
                .build();

        emailVerificationTokenRepository.save(verificationToken);

        // 5. Gửi Email chứa rawToken tới user (Async via Kafka / Event Publisher)
        emailService.sendVerificationEmail(savedUser.getEmail(), savedUser.getFullName(), rawToken);

        return RegisterResponse.builder()
                .userId(savedUser.getId())
                .email(savedUser.getEmail())
                .fullName(savedUser.getFullName())
                .status(savedUser.getStatus().name())
                .message("Đăng ký thành công. Vui lòng kiểm tra email để xác thực tài khoản.")
                .createdAt(savedUser.getCreatedAt())
                .build();
    }

    private String hashSha256(String data) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(data.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(hash);
        } catch (NoSuchAlgorithmException e) {
            throw new RuntimeException("Lỗi mã hóa SHA-256 token", e);
        }
    }

    @Transactional
    public LoginResponse login(LoginRequest request, String userAgent, String clientIp) {
        // 1. Tìm User theo email
        User user = userRepository.findByEmailWithRolesAndPermissions(request.getEmail())
                .orElseThrow(() -> new AppException(ErrorCode.INVALID_CREDENTIALS));

        LocalDateTime now = LocalDateTime.now();

        // Kiểm tra khóa do nhập sai nhiều lần
        if (user.getLockedUntil() != null) {
            if (user.getLockedUntil().isAfter(now)) {
                throw new AppException(ErrorCode.ACCOUNT_LOCKED, "Tài khoản đang bị khóa tạm thời. Thử lại sau " + user.getLockedUntil());
            } else {
                // Đã hết 15 phút khóa -> Khôi phục về ACTIVE và reset bộ đếm
                user.setStatus(UserStatus.ACTIVE);
                user.setLockedUntil(null);
                user.setFailedLoginAttempts(0);
                userRepository.save(user);
            }
        } else if (user.getStatus() == UserStatus.LOCKED) {
            // Trường hợp bị khóa vĩnh viễn bởi Admin
            throw new AppException(ErrorCode.ACCOUNT_LOCKED, "Tài khoản của bạn đã bị khóa vĩnh viễn.");
        }

        // 2. Kiểm tra mật khẩu
        if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            // Tăng số lần đăng nhập thất bại
            int attempts = user.getFailedLoginAttempts() + 1;
            boolean shouldLock = attempts >= MAX_FAILED_ATTEMPTS;
            LocalDateTime lockTime = shouldLock ? now.plusMinutes(15) : null;

            // Gọi service phụ REQUIRES_NEW để commit số lần thử & event vào DB kể cả khi throw Exception bên dưới
            securityAuditService.recordFailedLogin(user, attempts, shouldLock, lockTime);

            throw new AppException(ErrorCode.INVALID_CREDENTIALS);
        }

        // 3. Kiểm tra trạng thái tài khoản
        if (user.getStatus() == UserStatus.PENDING_VERIFICATION) {
            throw new AppException(ErrorCode.ACCOUNT_NOT_ACTIVE, "Tài khoản chưa được xác thực email");
        }
        if (user.getStatus() == UserStatus.SUSPENDED || user.getStatus() == UserStatus.INACTIVE) {
            throw new AppException(ErrorCode.ACCOUNT_NOT_ACTIVE, "Tài khoản đã bị ngưng hoạt động");
        }
        // Rest số lần nhập sai nếu login thành công
        user.setFailedLoginAttempts(0);
        user.setLockedUntil(null);
        user.setLastLoginAt(now);
        user.setLastLoginIp(clientIp);
        user.setUpdatedAt(now);
        userRepository.save(user);

        // 4. Khởi tạo Session mới và token
        UUID tokenFamilyId = UUID.randomUUID();
        UserSession session = UserSession.builder()
                .user(user)
                .tokenFamilyId(tokenFamilyId)
                .status(SessionStatus.ACTIVE)
                .userAgent(userAgent)
                .ipAddress(clientIp)
                .createdAt(now)
                .lastUsedAt(now)
                .expiresAt(now.plusDays(7))
                .build();

        UserSession savedSession = userSessionRepository.save(session);

        // 5. Sinh AccessToken và RefreshToken
        String accessToken = jwtService.generateAccessToken(user, savedSession.getId());
        String rawRefreshToken = jwtService.generateRefreshToken(user, tokenFamilyId.toString());
        String refreshTokenHash = hashSha256(rawRefreshToken);

        // 6. Lưu RefreshToken vào Database
        RefreshToken refreshTokenEntity = RefreshToken.builder()
                .user(user)
                .session(savedSession)
                .tokenFamilyId(tokenFamilyId)
                .tokenHash(refreshTokenHash)
                .status(RefreshTokenStatus.ACTIVE)
                .createdAt(now)
                .expiresAt(now.plusDays(7))
                .build();

        refreshTokenRepository.save(refreshTokenEntity);

        // Cache session status và user profile vào Redis để JwtFilter không query MySQL
        authCacheService.cacheSessionStatus(savedSession.getId(), SessionStatus.ACTIVE);
        authCacheService.cacheUser(user);

        // 7. Cập nhật thông tin đăng nhập thành công của User
        securityAuditService.logSecurityEvent(user, "LOGIN_SUCCESS", "SUCCESS", "Đăng nhập thành công từ IP: " + clientIp);

        // 8. Trả về LoginResponse
        Set<String> roles = getUserRoles(user);
        Set<String> permissions = getUserPermissions(user);

        return LoginResponse.builder()
                .accessToken(accessToken)
                .refreshToken(rawRefreshToken)
                .tokenType("Bearer")
                .userId(user.getId())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .roles(roles)
                .permissions(permissions)
                .build();
    }

    //mức cách ly Giao dịch READ_COMMITTED hoặc REPEATABLE_READ cho hàm refresh. Khi phát hiện token đã USED hoặc REVOKED, ngay lập tức hủy toàn bộ Token Family, vô hiệu hóa Session và ghi Security Event.
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public LoginResponse refresh(RefreshRequest request) {
        String rawRefreshToken = request.getRefreshToken();
        String tokenHash = hashSha256(rawRefreshToken);

        // 1. Tìm Refresh Token trong Database theo Token Hash
        RefreshToken currentToken = refreshTokenRepository.findByTokenHash(tokenHash)
                .orElseThrow(() -> new AppException(ErrorCode.INVALID_TOKEN, "Refresh Token không tồn tại"));

        UserSession session = currentToken.getSession();
        User user = currentToken.getUser();
        LocalDateTime now = LocalDateTime.now();

        // 2. CẢNH BÁO BẢO MẬT: Kiểm tra nếu Refresh Token đã bị lộ ( dùng lại) / dùng lại (Replay Attack)
        if (currentToken.getStatus() == RefreshTokenStatus.USED || currentToken.getStatus() == RefreshTokenStatus.REVOKED) {
            securityAuditService.handleReplayAttack(currentToken);
            throw new AppException(ErrorCode.TOKEN_REPLAY_DETECTED);
        }

        // 3. Kiểm tra hạn sử dụng và trạng thái Session
        if (currentToken.getExpiresAt().isBefore(now) || currentToken.getStatus() == RefreshTokenStatus.EXPIRED) {
            currentToken.setStatus(RefreshTokenStatus.EXPIRED);
            refreshTokenRepository.save(currentToken);
            throw new AppException(ErrorCode.EXPIRED_TOKEN, "Refresh Token đã hết hạn");
        }

        if (session.getStatus() != SessionStatus.ACTIVE || session.getExpiresAt().isBefore(now)) {
            throw new AppException(ErrorCode.UNAUTHORIZED, "Phiên đăng nhập không còn hoạt động");
        }

        // 4. ROTATION: Đánh dấu Refresh Token cũ là USED
        currentToken.setStatus(RefreshTokenStatus.USED);
        currentToken.setUsedAt(now);

        // 5. Sinh cặp Access Token và Refresh Token mới
        String newAccessToken = jwtService.generateAccessToken(user, session.getId());
        String newRawRefreshToken = jwtService.generateRefreshToken(user, currentToken.getTokenFamilyId().toString());
        String newRefreshTokenHash = hashSha256(newRawRefreshToken);

        // 6. Tạo Entity Refresh Token mới và thiết lập liên kết `replacedBy`
        RefreshToken newRefreshTokenEntity = RefreshToken.builder()
                .user(user)
                .session(session)
                .tokenFamilyId(currentToken.getTokenFamilyId())
                .tokenHash(newRefreshTokenHash)
                .status(RefreshTokenStatus.ACTIVE)
                .createdAt(now)
                .expiresAt(now.plusDays(7))
                .build();

        RefreshToken savedNewToken = refreshTokenRepository.save(newRefreshTokenEntity);

        // Cập nhật con trỏ replacedBy ở token cũ
        currentToken.setReplacedBy(savedNewToken);
        refreshTokenRepository.save(currentToken);

        // Cập nhật thời gian hoạt động gần nhất của Session
        session.setLastUsedAt(now);
        authCacheService.cacheSessionStatus(session.getId(), SessionStatus.ACTIVE);
        authCacheService.cacheUser(user);
        userSessionRepository.save(session);

        // 7. Trả về LoginResponse chứa AccessToken & RefreshToken mới
        Set<String> roles = getUserRoles(user);
        Set<String> permissions = getUserPermissions(user);

        return LoginResponse.builder()
                .accessToken(newAccessToken)
                .refreshToken(newRawRefreshToken)
                .tokenType("Bearer")
                .userId(user.getId())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .roles(roles)
                .permissions(permissions)
                .build();
    }

    @Transactional
    public String verifyEmail(String rawToken) {
        String tokenHash = hashSha256(rawToken);

        EmailVerificationToken tokenEntity = emailVerificationTokenRepository.findByTokenHash(tokenHash)
                .orElseThrow(() -> new AppException(ErrorCode.INVALID_TOKEN, "Token xác thực không hợp lệ"));

        LocalDateTime now = LocalDateTime.now();

        if (tokenEntity.getUsedAt() != null) {
            throw new AppException(ErrorCode.INVALID_TOKEN, "Token này đã được sử dụng");
        }

        if (tokenEntity.getExpiresAt().isBefore(now)) {
            throw new AppException(ErrorCode.EXPIRED_TOKEN, "Token xác thực đã hết hạn");
        }

        // Kích hoạt User
        User user = tokenEntity.getUser();
        user.setStatus(UserStatus.ACTIVE);
        user.setEmailVerified(true);
        user.setEmailVerifiedAt(now);
        user.setUpdatedAt(now);
        userRepository.save(user);

        // Đánh dấu token đã dùng
        tokenEntity.setUsedAt(now);
        emailVerificationTokenRepository.save(tokenEntity);

        return "Xác thực email thành công! Bạn có thể đăng nhập ngay bây giờ.";
    }

    @Transactional
    public void logout(LogoutRequest request) {
        String rawRefreshToken = request.getRefreshToken();
        String tokenHash = hashSha256(rawRefreshToken);

        // 1. Tìm Refresh Token trong DB
        RefreshToken refreshToken = refreshTokenRepository.findByTokenHash(tokenHash).orElse(null);

        // Nếu token không tồn tại, ta bỏ qua (Idempotent API) để tránh lộ thông tin token
        if (refreshToken == null) {
            return;
        }

        LocalDateTime now = LocalDateTime.now();
        UserSession session = refreshToken.getSession();
        // 2. Thu hồi Refresh Token
        List<RefreshToken> tokens = refreshTokenRepository.findBySession_Id(session.getId());

        for (RefreshToken token : tokens) {
            if (token.getStatus() == RefreshTokenStatus.ACTIVE) {
                token.setStatus(RefreshTokenStatus.REVOKED);
                token.setRevokedAt(now);
            }
        }
        refreshTokenRepository.saveAll(tokens);

        // 3. Vô hiệu hóa Session liên kết với Refresh Token này
        session.setStatus(SessionStatus.REVOKED);
        userSessionRepository.save(session);
        authCacheService.revokeSession(session.getId());
        securityAuditService.logSecurityEvent(refreshToken.getUser(), "LOGOUT", "SUCCESS", "Đăng xuất thành công");
    }

    // Vô hiệu hóa MỌI Access Token & Session trên mọi thiết bị
    @Transactional
    public void logoutAll(User user) {
        securityAuditService.revokeAllSessions(user);
        authCacheService.evictUser(user.getEmail());
        securityAuditService.logSecurityEvent(user, "LOGOUT_ALL", "SUCCESS", "Đã hủy toàn bộ phiên đăng nhập trên tất cả thiết bị");
    }

    private void logSecurityEvent(User user, String eventType, String status, String details) {
        SecurityEvent event = SecurityEvent.builder()
                .user(user)
                .eventType(eventType)
                .metadata("{\"status\":\"" + status + "\", \"details\":\"" + details + "\"}")
                .createdAt(LocalDateTime.now())
                .build();
        securityEventRepository.save(event);
    }

    // 1. GỬI MÃ OTP
    @Transactional
    public void sendPasswordResetOtp(ForgotPasswordRequest request) {
        User user = userRepository.findByEmail(request.getEmail()).orElse(null);

        // Trả về im lặng để tránh lộ email có tồn tại hay không
        if (user == null || user.getStatus() != UserStatus.ACTIVE) {
            log.warn("Yêu cầu quên mật khẩu cho email không tồn tại hoặc chưa ACTIVE: {}", request.getEmail());
            return;
        }

        LocalDateTime now = LocalDateTime.now();

        // Sinh mã OTP 6 chữ số ngẫu nhiên (VD: 839201)
        String otpCode = String.format("%06d", java.util.concurrent.ThreadLocalRandom.current().nextInt(1000000));
        String otpHash = hashSha256(otpCode);

        // Tạo Entity lưu Hash của OTP vào DB
        PasswordResetToken resetTokenEntity = PasswordResetToken.builder()
                .user(user)
                .otpHash(otpHash)
                .expiresAt(now.plusMinutes(5)) // Mã OTP có hạn 5 phút
                .createdAt(now)
                .build();

        passwordResetTokenRepository.save(resetTokenEntity);

        // Gửi email chứa mã OTP
        emailService.sendResetPasswordOtpEmail(user.getEmail(), user.getFullName(), otpCode);

        securityAuditService.logSecurityEvent(user, "PASSWORD_RESET_OTP_REQUESTED", "SUCCESS", "Gửi mã OTP quên mật khẩu");
    }

    // 2. XÁC THỰC MÃ OTP -> TRẢ VỀ RESET TOKEN
    @Transactional
    public VerifyOtpResponse verifyPasswordResetOtp(VerifyOtpRequest request) {
        String otpHash = hashSha256(request.getOtpCode());
        LocalDateTime now = LocalDateTime.now();

        // Tìm OTP record theo Hash
        PasswordResetToken tokenEntity = passwordResetTokenRepository.findByOtpHash(otpHash)
                .filter(t -> t.getUser().getEmail().equalsIgnoreCase(request.getEmail()))
                .orElseThrow(() -> new AppException(ErrorCode.INVALID_TOKEN, "Mã OTP không chính xác hoặc email không khớp"));

        if (tokenEntity.getUsedAt() != null) {
            throw new AppException(ErrorCode.INVALID_TOKEN, "Mã OTP này đã được sử dụng");
        }

        if (tokenEntity.getExpiresAt().isBefore(now)) {
            throw new AppException(ErrorCode.EXPIRED_TOKEN, "Mã OTP đã hết hạn (chỉ có hiệu lực 5 phút)");
        }

        // Sinh Reset Token tạm thời (UUID nguyên bản cho Client, Hash lưu DB)
        String rawResetToken = UUID.randomUUID().toString();
        String resetTokenHash = hashSha256(rawResetToken);

        // Cập nhật record: Lưu resetTokenHash và gia hạn 10 phút để người dùng đổi mật khẩu
        tokenEntity.setResetTokenHash(resetTokenHash);
        tokenEntity.setExpiresAt(now.plusMinutes(10));
        passwordResetTokenRepository.save(tokenEntity);

        return VerifyOtpResponse.builder()
                .resetToken(rawResetToken)
                .message("Xác thực mã OTP thành công. Vui lòng nhập mật khẩu mới.")
                .build();
    }

    // 3. ĐẶT LẠI MẬT KHẨU MỚI và ĐĂNG XUẤT MỌI THIẾT BỊ
    @Transactional
    public void resetPasswordWithToken(ResetPasswordWithTokenRequest request) {
        String resetTokenHash = hashSha256(request.getResetToken());
        LocalDateTime now = LocalDateTime.now();

        PasswordResetToken tokenEntity = passwordResetTokenRepository.findByResetTokenHash(resetTokenHash)
                .orElseThrow(() -> new AppException(ErrorCode.INVALID_TOKEN, "Phiên đặt lại mật khẩu không hợp lệ"));

        if (tokenEntity.getUsedAt() != null) {
            throw new AppException(ErrorCode.INVALID_TOKEN, "Phiên đặt lại mật khẩu này đã được sử dụng");
        }

        if (tokenEntity.getExpiresAt().isBefore(now)) {
            throw new AppException(ErrorCode.EXPIRED_TOKEN, "Phiên đặt lại mật khẩu đã hết hạn");
        }

        User user = tokenEntity.getUser();

        // 1. Mã hóa mật khẩu mới bằng BCrypt trước khi lưu
        user.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));

        // 2. TĂNG AUTH_VERSION: Vô hiệu hóa toàn bộ Access Token cũ lập tức
        user.setAuthVersion(user.getAuthVersion() + 1);
        user.setPasswordChangedAt(now);
        user.setUpdatedAt(now);
        userRepository.save(user);

        // 3. Đánh dấu Token đã sử dụng xong
        tokenEntity.setUsedAt(now);
        passwordResetTokenRepository.save(tokenEntity);

        // 4. Đăng xuất tất cả phiên làm việc (REVOKED mọi UserSession hiện tại)
        List<UserSession> activeSessions = userSessionRepository.findByUser_IdAndStatus(user.getId(), SessionStatus.ACTIVE);
        for (UserSession session : activeSessions) {
            session.setStatus(SessionStatus.REVOKED);
            session.setRevokedAt(now);
        }
        userSessionRepository.saveAll(activeSessions);
        for (UserSession s : activeSessions) {
            authCacheService.revokeSession(s.getId());
        }
        authCacheService.evictUser(user.getEmail());

        securityAuditService.logSecurityEvent(user, "PASSWORD_RESET_SUCCESS", "SUCCESS", "Đặt lại mật khẩu thành công qua OTP");
    }

    private Set<String> getUserRoles(User user) {
        return user.getRoles().stream()
                .map(Role::getName)
                .collect(Collectors.toSet());
    }

    private Set<String> getUserPermissions(User user) {
        return user.getPermissions().stream()
                .map(Permission::getName)
                .collect(Collectors.toSet());
    }
}
