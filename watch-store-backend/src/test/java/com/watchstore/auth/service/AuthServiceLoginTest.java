package com.watchstore.auth.service;

import com.watchstore.auth.dto.request.LoginRequest;
import com.watchstore.auth.dto.response.LoginResponse;
import com.watchstore.auth.entity.SessionStatus;
import com.watchstore.auth.entity.UserSession;
import com.watchstore.auth.repository.*;
import com.watchstore.common.exception.AppException;
import com.watchstore.common.exception.ErrorCode;
import com.watchstore.role.entity.Role;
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
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

/**
 * Luồng đăng nhập, khóa tạm thời (#2) và đăng xuất mọi thiết bị (#1).
 */
@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class AuthServiceLoginTest {

    private static final String EMAIL = "khach@watchstore.vn";
    private static final String PASSWORD = "Secret@123";
    private static final String PASSWORD_HASH = "bcrypt-hash";
    private static final String DUMMY_HASH = "dummy-hash";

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

    @BeforeEach
    void setUp() {
        when(passwordEncoder.encode(anyString())).thenReturn(DUMMY_HASH);
        authService.initDummyPasswordHash();

        when(passwordEncoder.matches(PASSWORD, PASSWORD_HASH)).thenReturn(true);
        when(userSessionRepository.save(any(UserSession.class))).thenAnswer(inv -> {
            UserSession s = inv.getArgument(0);
            s.setId(UUID.randomUUID());
            return s;
        });
        when(jwtService.generateAccessToken(any(), any())).thenReturn("access-token");
        when(jwtService.generateRefreshToken(any(), anyString())).thenReturn("refresh-token");
    }

    private User user(UserStatus status) {
        return User.builder()
                .id(UUID.randomUUID())
                .email(EMAIL)
                .passwordHash(PASSWORD_HASH)
                .fullName("Khách Hàng")
                .status(status)
                .emailVerified(status != UserStatus.PENDING_VERIFICATION)
                .authVersion(0L)
                .failedLoginAttempts(0)
                .roles(new HashSet<>(Set.of(Role.builder().name("CUSTOMER").build())))
                .permissions(new HashSet<>())
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();
    }

    private LoginRequest request(String password) {
        return LoginRequest.builder().email(EMAIL).password(password).build();
    }

    private void givenUser(User user) {
        when(userRepository.findByEmailWithRolesAndPermissions(EMAIL)).thenReturn(Optional.of(user));
    }

    @Test
    void googleCreatesCustomerAndIssuesStoreSession() {
        var identity = new GoogleIdentityVerifier.Identity("google-sub", "customer@gmail.com", "Khách hàng");
        when(roleRepository.findByName("CUSTOMER")).thenReturn(Optional.of(Role.builder().name("CUSTOMER").build()));
        when(userRepository.saveAndFlush(any(User.class))).thenAnswer(invocation -> {
            User user = invocation.getArgument(0);
            user.setId(UUID.randomUUID());
            return user;
        });

        LoginResponse result = authService.loginWithGoogle(identity, "UA", "127.0.0.1");

        assertThat(result.getRoles()).containsExactly("CUSTOMER");
        assertThat(result.getAccessToken()).isEqualTo("access-token");
        assertThat(result.getRefreshToken()).isEqualTo("refresh-token");
        verify(userRepository).saveAndFlush(argThat(user -> user.isEmailVerified()
                && user.getStatus() == UserStatus.ACTIVE && "google-sub".equals(user.getGoogleSubject())));
        verify(refreshTokenRepository).save(any());
    }

    @Test
    void googleDoesNotAutomaticallyLinkExistingEmail() {
        var identity = new GoogleIdentityVerifier.Identity("google-sub", EMAIL, "Khách hàng");
        when(userRepository.existsByEmail(EMAIL)).thenReturn(true);

        AppException error = assertThrows(AppException.class,
                () -> authService.loginWithGoogle(identity, "UA", "127.0.0.1"));

        assertThat(error.getErrorCode()).isEqualTo(ErrorCode.EMAIL_ALREADY_EXISTS);
        verify(userSessionRepository, never()).save(any());
    }

    @Test
    void googleLinksAuthenticatedCustomerWithMatchingEmail() {
        User existing = user(UserStatus.ACTIVE);
        var identity = new GoogleIdentityVerifier.Identity("google-sub", EMAIL, "Khách hàng");
        when(userRepository.findByIdForUpdate(existing.getId())).thenReturn(Optional.of(existing));

        authService.linkGoogle(existing.getId(), identity);

        assertThat(existing.getGoogleSubject()).isEqualTo("google-sub");
        verify(userRepository).saveAndFlush(existing);
    }

    @Test
    void facebookCreatesCustomerAndSignsInWithoutEmailVerification() {
        var identity = new FacebookIdentityVerifier.Identity("123456", EMAIL, "Khách hàng");
        when(roleRepository.findByName("CUSTOMER")).thenReturn(Optional.of(Role.builder().name("CUSTOMER").build()));
        when(userRepository.saveAndFlush(any(User.class))).thenAnswer(invocation -> {
            User created = invocation.getArgument(0);
            created.setId(UUID.randomUUID());
            return created;
        });

        LoginResponse result = authService.loginWithFacebook(identity, "UA", "127.0.0.1");

        assertThat(result.getAccessToken()).isEqualTo("access-token");
        assertThat(result.getRefreshToken()).isEqualTo("refresh-token");
        verify(userRepository).saveAndFlush(argThat(created -> created.getStatus() == UserStatus.ACTIVE
                && !created.isEmailVerified() && "123456".equals(created.getFacebookSubject())));
        verifyNoInteractions(emailVerificationTokenRepository, emailService);
    }

    @Test
    void facebookActivatesCustomerCreatedByPreviousFacebookFlow() {
        User existing = user(UserStatus.PENDING_VERIFICATION);
        existing.setFacebookSubject("123456");
        var identity = new FacebookIdentityVerifier.Identity("123456", EMAIL, "Khách hàng");
        when(userRepository.findIdByFacebookSubject(identity.subject())).thenReturn(Optional.of(existing.getId()));
        when(userRepository.findByIdForUpdate(existing.getId())).thenReturn(Optional.of(existing));

        LoginResponse result = authService.loginWithFacebook(identity, "UA", "127.0.0.1");

        assertThat(result.getUserId()).isEqualTo(existing.getId());
        assertThat(existing.getStatus()).isEqualTo(UserStatus.ACTIVE);
        assertThat(existing.isEmailVerified()).isFalse();
        verifyNoInteractions(emailVerificationTokenRepository, emailService);
    }

    @Test
    @DisplayName("Email không tồn tại: vẫn chạy BCrypt (chống dò email) và trả INVALID_CREDENTIALS")
    void unknownEmail_runsDummyBcrypt() {
        when(userRepository.findByEmailWithRolesAndPermissions(EMAIL)).thenReturn(Optional.empty());

        AppException ex = assertThrows(AppException.class,
                () -> authService.login(request(PASSWORD), "UA", "1.1.1.1"));

        assertThat(ex.getErrorCode()).isEqualTo(ErrorCode.INVALID_CREDENTIALS);
        verify(passwordEncoder).matches(PASSWORD, DUMMY_HASH);
    }

    @Test
    @DisplayName("Admin khóa (status LOCKED, lockedUntil null): bị chặn, không kiểm tra mật khẩu")
    void adminLocked_isRejected() {
        givenUser(user(UserStatus.LOCKED));

        AppException ex = assertThrows(AppException.class,
                () -> authService.login(request(PASSWORD), "UA", "1.1.1.1"));

        assertThat(ex.getErrorCode()).isEqualTo(ErrorCode.ACCOUNT_LOCKED);
        verify(passwordEncoder, never()).matches(eq(PASSWORD), eq(PASSWORD_HASH));
    }

    @Test
    @DisplayName("Đang khóa tạm thời: bị chặn và status KHÔNG bị thay đổi")
    void temporarilyLocked_isRejected_statusUnchanged() {
        User u = user(UserStatus.ACTIVE);
        u.setLockedUntil(LocalDateTime.now().plusMinutes(10));
        givenUser(u);

        AppException ex = assertThrows(AppException.class,
                () -> authService.login(request(PASSWORD), "UA", "1.1.1.1"));

        assertThat(ex.getErrorCode()).isEqualTo(ErrorCode.ACCOUNT_LOCKED);
        assertThat(u.getStatus()).isEqualTo(UserStatus.ACTIVE);
    }

    @Test
    @DisplayName("Lỗi #2: hết khóa tạm thời nhưng tài khoản CHƯA xác thực email -> vẫn bị chặn")
    void tempLockExpired_unverifiedAccount_stillBlocked() {
        User u = user(UserStatus.PENDING_VERIFICATION);
        u.setFailedLoginAttempts(5);
        u.setLockedUntil(LocalDateTime.now().minusMinutes(1));
        givenUser(u);

        AppException ex = assertThrows(AppException.class,
                () -> authService.login(request(PASSWORD), "UA", "1.1.1.1"));

        assertThat(ex.getErrorCode()).isEqualTo(ErrorCode.ACCOUNT_NOT_ACTIVE);
        assertThat(u.getStatus()).isEqualTo(UserStatus.PENDING_VERIFICATION);
        verify(userSessionRepository, never()).save(any());
    }

    @Test
    @DisplayName("Lỗi #2: hết khóa tạm thời nhưng tài khoản SUSPENDED -> vẫn bị chặn")
    void tempLockExpired_suspendedAccount_stillBlocked() {
        User u = user(UserStatus.SUSPENDED);
        u.setLockedUntil(LocalDateTime.now().minusMinutes(1));
        givenUser(u);

        AppException ex = assertThrows(AppException.class,
                () -> authService.login(request(PASSWORD), "UA", "1.1.1.1"));

        assertThat(ex.getErrorCode()).isEqualTo(ErrorCode.ACCOUNT_NOT_ACTIVE);
        assertThat(u.getStatus()).isEqualTo(UserStatus.SUSPENDED);
    }

    @Test
    @DisplayName("Hết khóa tạm thời, tài khoản ACTIVE, đúng mật khẩu -> đăng nhập thành công, reset bộ đếm")
    void tempLockExpired_activeAccount_loginSucceeds() {
        User u = user(UserStatus.ACTIVE);
        u.setFailedLoginAttempts(5);
        u.setLockedUntil(LocalDateTime.now().minusMinutes(1));
        givenUser(u);

        LoginResponse response = authService.login(request(PASSWORD), "UA", "1.1.1.1");

        assertThat(response.getAccessToken()).isEqualTo("access-token");
        assertThat(response.getRefreshToken()).isEqualTo("refresh-token");
        assertThat(u.getLockedUntil()).isNull();
        assertThat(u.getFailedLoginAttempts()).isZero();
        assertThat(u.getStatus()).isEqualTo(UserStatus.ACTIVE);
        verify(authCacheService).cacheSessionStatus(any(UUID.class), eq(SessionStatus.ACTIVE));
    }

    @Test
    @DisplayName("Sai mật khẩu lần thứ 5 -> ghi nhận khóa tạm thời 15 phút")
    void fifthWrongPassword_locksTemporarily() {
        User u = user(UserStatus.ACTIVE);
        u.setFailedLoginAttempts(4);
        givenUser(u);
        when(passwordEncoder.matches("wrong", PASSWORD_HASH)).thenReturn(false);

        AppException ex = assertThrows(AppException.class,
                () -> authService.login(request("wrong"), "UA", "1.1.1.1"));

        assertThat(ex.getErrorCode()).isEqualTo(ErrorCode.INVALID_CREDENTIALS);
        verify(securityAuditService).recordFailedLogin(eq(u), eq(5), eq(true), notNull());
    }

    @Test
    @DisplayName("Lỗi #1: logoutAll load User từ DB rồi mới thu hồi phiên")
    void logoutAll_loadsManagedUserFromDb() {
        User managed = user(UserStatus.ACTIVE);
        when(userRepository.findById(managed.getId())).thenReturn(Optional.of(managed));

        authService.logoutAll(managed.getId());

        verify(securityAuditService).revokeAllSessions(same(managed), anyString());
    }

    @Test
    @DisplayName("logoutAll với user không tồn tại -> USER_NOT_FOUND, không thu hồi gì")
    void logoutAll_unknownUser() {
        UUID id = UUID.randomUUID();
        when(userRepository.findById(id)).thenReturn(Optional.empty());

        AppException ex = assertThrows(AppException.class, () -> authService.logoutAll(id));

        assertThat(ex.getErrorCode()).isEqualTo(ErrorCode.USER_NOT_FOUND);
        verify(securityAuditService, never()).revokeAllSessions(any(User.class), anyString());
    }
}
