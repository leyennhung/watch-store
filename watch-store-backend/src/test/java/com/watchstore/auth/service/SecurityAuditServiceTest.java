package com.watchstore.auth.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.watchstore.auth.entity.RefreshToken;
import com.watchstore.auth.entity.RefreshTokenStatus;
import com.watchstore.auth.entity.SessionStatus;
import com.watchstore.auth.entity.UserSession;
import com.watchstore.auth.repository.RefreshTokenRepository;
import com.watchstore.auth.repository.SecurityEventRepository;
import com.watchstore.auth.repository.UserSessionRepository;
import com.watchstore.security.service.AuthCacheService;
import com.watchstore.user.entity.User;
import com.watchstore.user.entity.UserStatus;
import com.watchstore.user.repository.UserRepository;
import jakarta.persistence.EntityManager;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Spy;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;
import org.springframework.transaction.support.TransactionSynchronizationManager;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

/**
 * Khóa tạm thời (#2) và chốt chặn principal từ cache (#1).
 */
@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class SecurityAuditServiceTest {

    @Mock private UserRepository userRepository;
    @Mock private SecurityEventRepository securityEventRepository;
    @Mock private RefreshTokenRepository refreshTokenRepository;
    @Mock private UserSessionRepository userSessionRepository;
    @Spy private ObjectMapper objectMapper = new ObjectMapper();
    @Mock private AuthCacheService authCacheService;
    @Mock private EntityManager entityManager;

    @InjectMocks private SecurityAuditService securityAuditService;

    @BeforeEach
    void initTxSync() {
        // revokeAllSessions đăng ký afterCommit -> cần synchronization đang hoạt động
        TransactionSynchronizationManager.initSynchronization();
    }

    @AfterEach
    void clearTxSync() {
        TransactionSynchronizationManager.clearSynchronization();
    }

    private User user(UserStatus status) {
        return User.builder()
                .id(UUID.randomUUID())
                .email("u@watchstore.vn")
                .passwordHash("hash")
                .status(status)
                .authVersion(3L)
                .failedLoginAttempts(4)
                .build();
    }

    @Test
    @DisplayName("Lỗi #2: khóa tạm thời chỉ đặt lockedUntil, KHÔNG đổi status")
    void recordFailedLogin_lock_keepsStatus() {
        User u = user(UserStatus.PENDING_VERIFICATION);
        LocalDateTime lockTime = LocalDateTime.now().plusMinutes(15);

        securityAuditService.recordFailedLogin(u, 5, true, lockTime);

        assertThat(u.getStatus()).isEqualTo(UserStatus.PENDING_VERIFICATION);
        assertThat(u.getLockedUntil()).isEqualTo(lockTime);
        assertThat(u.getFailedLoginAttempts()).isEqualTo(5);
        verify(userRepository).save(u);
    }

    @Test
    @DisplayName("Sai mật khẩu chưa tới ngưỡng: chỉ tăng bộ đếm")
    void recordFailedLogin_noLock() {
        User u = user(UserStatus.ACTIVE);

        securityAuditService.recordFailedLogin(u, 2, false, null);

        assertThat(u.getLockedUntil()).isNull();
        assertThat(u.getFailedLoginAttempts()).isEqualTo(2);
    }

    @Test
    @DisplayName("Lỗi #1: revokeAllSessions từ chối User không do JPA quản lý (principal từ cache)")
    void revokeAllSessions_rejectsDetachedUser() {
        User detached = user(UserStatus.ACTIVE);
        when(entityManager.contains(detached)).thenReturn(false);

        assertThrows(IllegalStateException.class,
                () -> securityAuditService.revokeAllSessions(detached, "test"));

        verify(userRepository, never()).save(any());
    }

    @Test
    @DisplayName("revokeAllSessions với User thật: tăng authVersion, thu hồi session và refresh token")
    void revokeAllSessions_managedUser() {
        User managed = user(UserStatus.ACTIVE);
        when(entityManager.contains(managed)).thenReturn(true);

        UserSession session = UserSession.builder()
                .id(UUID.randomUUID()).user(managed).status(SessionStatus.ACTIVE).build();
        RefreshToken active = RefreshToken.builder().status(RefreshTokenStatus.ACTIVE).build();
        RefreshToken used = RefreshToken.builder().status(RefreshTokenStatus.USED).build();

        when(userSessionRepository.findByUserIdAndStatusWithLock(managed.getId(), SessionStatus.ACTIVE))
                .thenReturn(List.of(session));
        when(refreshTokenRepository.findBySession_Id(session.getId())).thenReturn(List.of(active, used));

        securityAuditService.revokeAllSessions(managed, "test");

        assertThat(managed.getAuthVersion()).isEqualTo(4L);
        assertThat(session.getStatus()).isEqualTo(SessionStatus.REVOKED);
        assertThat(active.getStatus()).isEqualTo(RefreshTokenStatus.REVOKED);
        assertThat(used.getStatus()).isEqualTo(RefreshTokenStatus.USED);
        verify(userRepository).save(managed);
        verify(securityEventRepository).save(any());
        // Redis chỉ cập nhật sau commit
        verify(authCacheService, never()).revokeSession(eq(session.getId()));
        assertThat(TransactionSynchronizationManager.getSynchronizations()).hasSize(1);
    }
}
