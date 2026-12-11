package com.watchstore.auth.service;

import com.watchstore.auth.dto.request.*;
import com.watchstore.auth.dto.response.LoginResponse;
import com.watchstore.auth.dto.response.RefreshRotationResult;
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
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

import jakarta.annotation.PostConstruct;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Duration;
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
    private final RefreshTokenRotationService refreshTokenRotationService;

    private static final int MAX_FAILED_ATTEMPTS = 5;

    private static final SecureRandom SECURE_RANDOM = new SecureRandom();
    private static final int MAX_OTP_ATTEMPTS = 5;
    private static final Duration OTP_RESEND_COOLDOWN = Duration.ofSeconds(60);

    // Hash giả để chạy BCrypt khi email không tồn tại (không final: nằm ngoài @RequiredArgsConstructor)
    private String dummyPasswordHash;

    @PostConstruct
    void initDummyPasswordHash() {
        dummyPasswordHash = passwordEncoder.encode(UUID.randomUUID().toString());
    }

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

        issueVerificationEmail(savedUser, now);

        return RegisterResponse.builder()
                .userId(savedUser.getId())
                .email(savedUser.getEmail())
                .fullName(savedUser.getFullName())
                .status(savedUser.getStatus().name())
                .message("Đăng ký thành công. Vui lòng kiểm tra email để xác thực tài khoản.")
                .createdAt(savedUser.getCreatedAt())
                .build();
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public void resendVerification(String email) {
        userRepository.findIdByEmail(email.strip().toLowerCase(Locale.ROOT))
                .flatMap(userRepository::findByIdForUpdate)
                .filter(user -> user.getStatus() == UserStatus.PENDING_VERIFICATION && !user.isEmailVerified())
                .ifPresent(user -> {
                    LocalDateTime now = LocalDateTime.now();
                    if (!emailVerificationTokenRepository.existsByUser_IdAndCreatedAtAfter(
                            user.getId(), now.minusMinutes(1))) {
                        issueVerificationEmail(user, now);
                    }
                });
    }

    private void issueVerificationEmail(User user, LocalDateTime now) {
        String rawToken = UUID.randomUUID().toString();
        String tokenHash = hashSha256(rawToken);

        EmailVerificationToken verificationToken = EmailVerificationToken.builder()
                .user(user)
                .tokenHash(tokenHash)
                .expiresAt(now.plusHours(24)) // Hạn 24h
                .createdAt(now)
                .build();

        emailVerificationTokenRepository.save(verificationToken);

        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override
            public void afterCommit() {
                emailService.sendVerificationEmail(user.getEmail(), user.getFullName(), rawToken);
            }
        });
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
        User user = userRepository.findByEmailWithRolesAndPermissions(request.getEmail()).orElse(null);
        if (user == null) {
            // Vẫn chạy BCrypt để thời gian phản hồi giống email có tồn tại (chống dò email)
            passwordEncoder.matches(request.getPassword(), dummyPasswordHash);
            throw new AppException(ErrorCode.INVALID_CREDENTIALS);
        }

        LocalDateTime now = LocalDateTime.now();

        // 1a. Khóa vĩnh viễn bởi Admin (status = LOCKED chỉ dành cho Admin)
        if (user.getStatus() == UserStatus.LOCKED) {
            throw new AppException(ErrorCode.ACCOUNT_LOCKED, "Tài khoản của bạn đã bị khóa.");
        }

        // 1b. Khóa tạm thời do nhập sai: chỉ dựa vào lockedUntil, KHÔNG đổi status
        if (user.getLockedUntil() != null) {
            if (user.getLockedUntil().isAfter(now)) {
                throw new AppException(ErrorCode.ACCOUNT_LOCKED, "Tài khoản đang bị khóa tạm thời. Thử lại sau " + user.getLockedUntil());
            }
            // Hết thời gian khóa: chỉ reset bộ đếm, giữ nguyên status gốc
            // (PENDING_VERIFICATION / SUSPENDED / INACTIVE vẫn bị chặn ở bước 3)
            user.setLockedUntil(null);
            user.setFailedLoginAttempts(0);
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
        return createLoginSession(user, userAgent, clientIp, now);
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public LoginResponse loginWithGoogle(GoogleIdentityVerifier.Identity identity, String userAgent, String clientIp) {
        LocalDateTime now = LocalDateTime.now();
        User user = userRepository.findIdByGoogleSubject(identity.subject())
                .flatMap(userRepository::findByIdForUpdate)
                .orElseGet(() -> createGoogleCustomer(identity, now));
        requireActiveCustomer(user, now);
        return createLoginSession(user, userAgent, clientIp, now);
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public void linkGoogle(UUID userId, GoogleIdentityVerifier.Identity identity) {
        User user = userRepository.findByIdForUpdate(userId)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND));
        requireActiveCustomer(user, LocalDateTime.now());
        if (!user.getEmail().equalsIgnoreCase(identity.email())) {
            throw new AppException(ErrorCode.FORBIDDEN, "Email Google phải trùng với email tài khoản.");
        }
        if (user.getGoogleSubject() != null && !user.getGoogleSubject().equals(identity.subject())) {
            throw new AppException(ErrorCode.EMAIL_ALREADY_EXISTS, "Tài khoản đã liên kết với một Google khác.");
        }
        if (userRepository.findIdByGoogleSubject(identity.subject()).filter(id -> !id.equals(userId)).isPresent()) {
            throw new AppException(ErrorCode.EMAIL_ALREADY_EXISTS, "Tài khoản Google đã được liên kết.");
        }
        user.setGoogleSubject(identity.subject());
        userRepository.saveAndFlush(user);
    }

    private User createGoogleCustomer(GoogleIdentityVerifier.Identity identity, LocalDateTime now) {
        if (userRepository.existsByEmail(identity.email())) {
            throw new AppException(ErrorCode.EMAIL_ALREADY_EXISTS, "Hãy đăng nhập bằng mật khẩu rồi liên kết Google.");
        }
        return userRepository.saveAndFlush(newSocialCustomer(identity.email(), identity.name())
                .googleSubject(identity.subject())
                .status(UserStatus.ACTIVE)
                .emailVerified(true)
                .emailVerifiedAt(now)
                .build());
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public LoginResponse loginWithFacebook(FacebookIdentityVerifier.Identity identity,
                                           String userAgent, String clientIp) {
        LocalDateTime now = LocalDateTime.now();
        User user = userRepository.findIdByFacebookSubject(identity.subject())
                .flatMap(userRepository::findByIdForUpdate).orElse(null);
        if (user == null) {
            if (userRepository.existsByEmail(identity.email())) {
                throw new AppException(ErrorCode.EMAIL_ALREADY_EXISTS, "Hãy đăng nhập để liên kết Facebook.");
            }
            user = userRepository.saveAndFlush(newSocialCustomer(identity.email(), identity.name())
                    .facebookSubject(identity.subject())
                    .status(UserStatus.ACTIVE)
                    .build());
        }
        if (user.getStatus() == UserStatus.PENDING_VERIFICATION) {
            user.setStatus(UserStatus.ACTIVE);
        }
        requireActiveCustomerAccount(user, now);
        return createLoginSession(user, userAgent, clientIp, now);
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public void linkFacebook(UUID userId, FacebookIdentityVerifier.Identity identity) {
        User user = userRepository.findByIdForUpdate(userId)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND));
        requireActiveCustomer(user, LocalDateTime.now());
        if (!user.getEmail().equalsIgnoreCase(identity.email())) {
            throw new AppException(ErrorCode.FORBIDDEN, "Email Facebook phải trùng với email tài khoản.");
        }
        if ((user.getFacebookSubject() != null && !user.getFacebookSubject().equals(identity.subject()))
                || userRepository.findIdByFacebookSubject(identity.subject()).filter(id -> !id.equals(userId)).isPresent()) {
            throw new AppException(ErrorCode.EMAIL_ALREADY_EXISTS, "Tài khoản Facebook đã được liên kết.");
        }
        user.setFacebookSubject(identity.subject());
        userRepository.saveAndFlush(user);
    }

    private User.UserBuilder newSocialCustomer(String email, String name) {
        Role role = roleRepository.findByName("CUSTOMER")
                .orElseThrow(() -> new AppException(ErrorCode.INTERNAL_SERVER_ERROR));
        return User.builder()
                .email(email)
                .fullName(name.substring(0, name.offsetByCodePoints(0, Math.min(100, name.codePointCount(0, name.length())))))
                .passwordHash(passwordEncoder.encode(UUID.randomUUID().toString()))
                .roles(new HashSet<>(Set.of(role)));
    }

    private void requireActiveCustomer(User user, LocalDateTime now) {
        requireActiveCustomerAccount(user, now);
        if (!user.isEmailVerified()) {
            throw new AppException(ErrorCode.ACCOUNT_NOT_ACTIVE);
        }
    }

    private void requireActiveCustomerAccount(User user, LocalDateTime now) {
        if (!getUserRoles(user).equals(Set.of("CUSTOMER"))) {
            throw new AppException(ErrorCode.FORBIDDEN, "Đăng nhập mạng xã hội chỉ dành cho khách hàng.");
        }
        if (user.getStatus() == UserStatus.LOCKED
                || (user.getLockedUntil() != null && user.getLockedUntil().isAfter(now))) {
            throw new AppException(ErrorCode.ACCOUNT_LOCKED);
        }
        if (user.getStatus() != UserStatus.ACTIVE) {
            throw new AppException(ErrorCode.ACCOUNT_NOT_ACTIVE);
        }
    }

    private LoginResponse createLoginSession(User user, String userAgent, String clientIp, LocalDateTime now) {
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
    public LoginResponse refresh(RefreshRequest request) {

        // 1. Hash Refresh Token
        String tokenHash = hashSha256(
                request.getRefreshToken()
        );

        // 2. Rotation trong transaction riêng
        RefreshRotationResult result =
                refreshTokenRotationService.rotate(tokenHash);

        // 3. Replay Attack
        // Session và Refresh Token đã được thu hồi
        if (result.isReplayDetected()) {
            throw new AppException(
                    ErrorCode.TOKEN_REPLAY_DETECTED
            );
        }

        // 4. Refresh Token hết hạn
        if (result.isExpired()) {
            throw new AppException(
                    ErrorCode.EXPIRED_TOKEN,
                    "Refresh Token đã hết hạn"
            );
        }

        // 5. Thành công
        return result.getResponse();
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
        User user = userRepository.findByIdForUpdate(tokenEntity.getUser().getId())
                .orElseThrow(() -> new AppException(ErrorCode.INVALID_TOKEN, "Token xác thực không hợp lệ"));
        if (user.getStatus() != UserStatus.PENDING_VERIFICATION || user.isEmailVerified()) {
            throw new AppException(ErrorCode.INVALID_TOKEN, "Tài khoản không còn chờ xác minh");
        }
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

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public void logout(LogoutRequest request) {

        String tokenHash = hashSha256(
                request.getRefreshToken()
        );

        // 1. Chỉ lấy Session ID, chưa tải RefreshToken entity
        UUID sessionId = refreshTokenRepository
                .findSessionIdByTokenHash(tokenHash)
                .orElse(null);

        // Token không tồn tại: logout idempotent
        if (sessionId == null) {
            return;
        }

        // 2. Khóa Session trước, giống RefreshTokenRotationService
        UserSession session = userSessionRepository
                .findByIdWithLock(sessionId)
                .orElse(null);

        if (session == null) {
            return;
        }

        LocalDateTime now = LocalDateTime.now();

        boolean alreadyRevoked =
                session.getStatus() == SessionStatus.REVOKED;

        // 3. Lấy tất cả Refresh Token thuộc Session
        List<RefreshToken> tokens =
                refreshTokenRepository.findBySession_Id(sessionId);

        // 4. Thu hồi các Refresh Token còn ACTIVE
        for (RefreshToken token : tokens) {
            if (token.getStatus() == RefreshTokenStatus.ACTIVE) {
                token.setStatus(RefreshTokenStatus.REVOKED);
                token.setRevokedAt(now);
            }
        }

        // 5. Thu hồi Session nếu chưa bị thu hồi
        if (!alreadyRevoked) {
            session.setStatus(SessionStatus.REVOKED);
            session.setRevokedAt(now);
        }

        // 6. Đồng bộ Redis sau khi MySQL commit
        TransactionSynchronizationManager.registerSynchronization(
                new TransactionSynchronization() {
                    @Override
                    public void afterCommit() {
                        authCacheService.revokeSession(sessionId);
                    }
                }
        );

        // 7. Chỉ ghi Security Event khi Session mới bị thu hồi
        if (!alreadyRevoked) {
            securityAuditService.logSecurityEvent(
                    session.getUser(),
                    "LOGOUT",
                    "SUCCESS",
                    "Đăng xuất thành công"
            );
        }
    }

    // Vô hiệu hóa MỌI Access Token & Session trên mọi thiết bị
    @Transactional
    public void logoutAll(UUID userId) {
        // Luôn load User thật từ DB; principal chỉ là bản sao từ Redis (thiếu passwordHash...)
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND));

        securityAuditService.revokeAllSessions(
                user,
                "Đăng xuất khỏi tất cả thiết bị"
        );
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

    // Gắn userId vào hash: OTP của các user khác nhau không bao giờ trùng nhau
    private String hashOtp(UUID userId, String otpCode) {
        return hashSha256(userId + ":" + otpCode);
    }

    private AppException invalidOtp() {
        return new AppException(ErrorCode.INVALID_TOKEN, "Mã OTP không chính xác hoặc đã hết hiệu lực");
    }

    // 1. GỬI MÃ OTP
    @Transactional
    public void sendPasswordResetOtp(ForgotPasswordRequest request) {
        User user = userRepository.findByEmail(request.getEmail()).orElse(null);

        // Trả về im lặng để tránh lộ email có tồn tại hay không
        if (user == null || user.getStatus() != UserStatus.ACTIVE
                || (user.getFacebookSubject() != null && !user.isEmailVerified())) {
            log.warn("Yêu cầu quên mật khẩu cho email không tồn tại hoặc chưa ACTIVE: {}", request.getEmail());
            return;
        }

        LocalDateTime now = LocalDateTime.now();

        // Chống spam: tối đa 1 OTP / 60 giây cho mỗi user (trả về im lặng)
        boolean inCooldown = passwordResetTokenRepository
                .findFirstByUser_IdOrderByCreatedAtDesc(user.getId())
                .map(t -> t.getCreatedAt().plus(OTP_RESEND_COOLDOWN).isAfter(now))
                .orElse(false);
        if (inCooldown) {
            log.warn("Yêu cầu OTP quá nhanh cho user {}", user.getId());
            return;
        }

        // Chỉ một OTP còn hiệu lực tại một thời điểm
        passwordResetTokenRepository.invalidatePending(user.getId(), now);

        // OTP 6 chữ số sinh bằng nguồn ngẫu nhiên an toàn mật mã
        String otpCode = String.format("%06d", SECURE_RANDOM.nextInt(1_000_000));

        PasswordResetToken resetTokenEntity = PasswordResetToken.builder()
                .user(user)
                .otpHash(hashOtp(user.getId(), otpCode))
                .expiresAt(now.plusMinutes(5)) // Mã OTP có hạn 5 phút
                .createdAt(now)
                .build();

        passwordResetTokenRepository.save(resetTokenEntity);

        emailService.sendResetPasswordOtpEmail(user.getEmail(), user.getFullName(), otpCode);

        securityAuditService.logSecurityEvent(user, "PASSWORD_RESET_OTP_REQUESTED", "SUCCESS", "Gửi mã OTP quên mật khẩu");
    }

    // 2. XÁC THỰC MÃ OTP -> TRẢ VỀ RESET TOKEN (OTP chỉ xác thực được 1 lần)
    // noRollbackFor: số lần nhập sai phải được commit dù method ném lỗi
    @Transactional(noRollbackFor = AppException.class)
    public VerifyOtpResponse verifyPasswordResetOtp(VerifyOtpRequest request) {
        LocalDateTime now = LocalDateTime.now();

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(this::invalidOtp);

        // OTP đang chờ xác thực mới nhất (đã khóa PESSIMISTIC_WRITE)
        PasswordResetToken tokenEntity = passwordResetTokenRepository
                .findFirstByUser_IdAndUsedAtIsNullAndOtpVerifiedAtIsNullOrderByCreatedAtDesc(user.getId())
                .orElseThrow(this::invalidOtp);

        if (!tokenEntity.getExpiresAt().isAfter(now)) {
            throw new AppException(ErrorCode.EXPIRED_TOKEN, "Mã OTP đã hết hạn (chỉ có hiệu lực 5 phút)");
        }

        if (tokenEntity.getFailedAttempts() >= MAX_OTP_ATTEMPTS) {
            tokenEntity.setUsedAt(now);
            throw new AppException(ErrorCode.TOO_MANY_REQUESTS, "Nhập sai quá nhiều lần. Vui lòng yêu cầu mã mới.");
        }

        byte[] expected = tokenEntity.getOtpHash().getBytes(StandardCharsets.UTF_8);
        byte[] actual = hashOtp(user.getId(), request.getOtpCode()).getBytes(StandardCharsets.UTF_8);

        // So sánh thời gian hằng định
        if (!MessageDigest.isEqual(expected, actual)) {
            int attempts = tokenEntity.getFailedAttempts() + 1;
            tokenEntity.setFailedAttempts(attempts);
            if (attempts >= MAX_OTP_ATTEMPTS) {
                tokenEntity.setUsedAt(now); // Hủy OTP này
            }
            securityAuditService.logSecurityEvent(user, "PASSWORD_RESET_OTP_FAILED", "FAILURE",
                    "Nhập sai OTP lần " + attempts);
            throw invalidOtp();
        }

        // Đánh dấu OTP đã xác thực -> không thể verify lại, không gia hạn thêm
        String rawResetToken = UUID.randomUUID().toString();
        tokenEntity.setOtpVerifiedAt(now);
        tokenEntity.setResetTokenHash(hashSha256(rawResetToken));
        tokenEntity.setExpiresAt(now.plusMinutes(10)); // 10 phút để nhập mật khẩu mới

        return VerifyOtpResponse.builder()
                .resetToken(rawResetToken)
                .message("Xác thực mã OTP thành công. Vui lòng nhập mật khẩu mới.")
                .build();
    }

    // 3. ĐẶT LẠI MẬT KHẨU MỚI và ĐĂNG XUẤT MỌI THIẾT BỊ
//    @Transactional
//    public void resetPasswordWithToken(ResetPasswordWithTokenRequest request) {
//        String resetTokenHash = hashSha256(request.getResetToken());
//        LocalDateTime now = LocalDateTime.now();
//
//        PasswordResetToken tokenEntity = passwordResetTokenRepository.findByResetTokenHash(resetTokenHash)
//                .orElseThrow(() -> new AppException(ErrorCode.INVALID_TOKEN, "Phiên đặt lại mật khẩu không hợp lệ"));
//
//        if (tokenEntity.getUsedAt() != null) {
//            throw new AppException(ErrorCode.INVALID_TOKEN, "Phiên đặt lại mật khẩu này đã được sử dụng");
//        }
//
//        if (tokenEntity.getExpiresAt().isBefore(now)) {
//            throw new AppException(ErrorCode.EXPIRED_TOKEN, "Phiên đặt lại mật khẩu đã hết hạn");
//        }
//
//        User user = tokenEntity.getUser();
//
//        // 1. Mã hóa mật khẩu mới bằng BCrypt trước khi lưu
//        user.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
//
//        // 2. TĂNG AUTH_VERSION: Vô hiệu hóa toàn bộ Access Token cũ lập tức
//        user.setAuthVersion(user.getAuthVersion() + 1);
//        user.setPasswordChangedAt(now);
//        user.setUpdatedAt(now);
//        userRepository.save(user);
//
//        // 3. Đánh dấu Token đã sử dụng xong
//        tokenEntity.setUsedAt(now);
//        passwordResetTokenRepository.save(tokenEntity);
//
//        // 4. Đăng xuất tất cả phiên làm việc (REVOKED mọi UserSession hiện tại)
//        List<UserSession> activeSessions = userSessionRepository.findByUser_IdAndStatus(user.getId(), SessionStatus.ACTIVE);
//        for (UserSession session : activeSessions) {
//            session.setStatus(SessionStatus.REVOKED);
//            session.setRevokedAt(now);
//        }
//        userSessionRepository.saveAll(activeSessions);
//        for (UserSession s : activeSessions) {
//            authCacheService.revokeSession(s.getId());
//        }
//        authCacheService.evictUser(user.getEmail());
//
//        securityAuditService.logSecurityEvent(user, "PASSWORD_RESET_SUCCESS", "SUCCESS", "Đặt lại mật khẩu thành công qua OTP");
//    }
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public void resetPasswordWithToken(ResetPasswordWithTokenRequest request) {
        String resetTokenHash = hashSha256(request.getResetToken());
        LocalDateTime now = LocalDateTime.now();
        // Khóa bản ghi: chống dùng cùng một reset token ở 2 request song song
        PasswordResetToken tokenEntity = passwordResetTokenRepository
                        .findByResetTokenHashForUpdate(resetTokenHash)
                        .orElseThrow(() -> new AppException(
                                ErrorCode.INVALID_TOKEN,
                                "Phiên đặt lại mật khẩu không hợp lệ"
                        ));

        if (tokenEntity.getOtpVerifiedAt() == null || tokenEntity.getUsedAt() != null) {
            throw new AppException(
                    ErrorCode.INVALID_TOKEN,
                    "Phiên đặt lại mật khẩu này đã được sử dụng"
            );
        }

        if (!tokenEntity.getExpiresAt().isAfter(now)) {
            throw new AppException(
                    ErrorCode.EXPIRED_TOKEN,
                    "Phiên đặt lại mật khẩu đã hết hạn"
            );
        }

        User user = tokenEntity.getUser();

        // 1. Cập nhật mật khẩu
        user.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
        user.setPasswordChangedAt(now);
        user.setUpdatedAt(now);

        // 2. Đánh dấu Reset Token đã sử dụng
        tokenEntity.setUsedAt(now);

        // 3. Thu hồi toàn bộ Session và Refresh Token
        // Method này đã tăng authVersion
        securityAuditService.revokeAllSessions(user, "Thu hồi toàn bộ phiên do đặt lại mật khẩu");

        // 4. Ghi Security Event
        securityAuditService.logSecurityEvent(
                user,
                "PASSWORD_RESET_SUCCESS",
                "SUCCESS",
                "Đặt lại mật khẩu thành công qua OTP"
        );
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
