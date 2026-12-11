package com.watchstore.auth.service;

import com.watchstore.auth.dto.response.RefreshRotationResult;
import com.watchstore.auth.entity.RefreshToken;
import com.watchstore.auth.entity.RefreshTokenStatus;
import com.watchstore.auth.entity.SessionStatus;
import com.watchstore.auth.entity.UserSession;
import com.watchstore.auth.repository.RefreshTokenRepository;
import com.watchstore.auth.repository.UserSessionRepository;
import com.watchstore.role.entity.Role;
import com.watchstore.security.jwt.JwtService;
import com.watchstore.security.service.AuthCacheService;
import com.watchstore.user.entity.User;
import com.watchstore.user.entity.UserStatus;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;
import org.springframework.transaction.support.TransactionSynchronizationManager;

import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

/**
 * Rotation refresh token, phát hiện replay và khoảng ân hạn cho request đồng thời (#5).
 */
@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class RefreshTokenRotationServiceTest {

    private static final String TOKEN_HASH = "old-token-hash";

    @Mock private RefreshTokenRepository refreshTokenRepository;
    @Mock private UserSessionRepository userSessionRepository;
    @Mock private JwtService jwtService;
    @Mock private SecurityAuditService securityAuditService;
    @Mock private AuthCacheService authCacheService;

    @InjectMocks private RefreshTokenRotationService rotationService;

    private User user;
    private UserSession session;
    private UUID familyId;

    @BeforeEach
    void setUp() {
        TransactionSynchronizationManager.initSynchronization();

        familyId = UUID.randomUUID();
        user = User.builder()
                .id(UUID.randomUUID())
                .email("u@watchstore.vn")
                .fullName("User")
                .status(UserStatus.ACTIVE)
                .authVersion(0L)
                .roles(new HashSet<>(Set.of(Role.builder().name("CUSTOMER").build())))
                .permissions(new HashSet<>())
                .build();
        session = UserSession.builder()
                .id(UUID.randomUUID())
                .user(user)
                .tokenFamilyId(familyId)
                .status(SessionStatus.ACTIVE)
                .expiresAt(LocalDateTime.now().plusDays(7))
                .build();

        when(refreshTokenRepository.findSessionIdByTokenHash(TOKEN_HASH)).thenReturn(Optional.of(session.getId()));
        when(userSessionRepository.findByIdWithLock(session.getId())).thenReturn(Optional.of(session));
        when(refreshTokenRepository.save(any(RefreshToken.class))).thenAnswer(inv -> inv.getArgument(0));
        when(jwtService.generateAccessToken(any(), any())).thenReturn("new-access");
        when(jwtService.generateRefreshToken(any(), anyString())).thenReturn("new-refresh");
    }

    @AfterEach
    void tearDown() {
        TransactionSynchronizationManager.clearSynchronization();
    }

    private RefreshToken token(RefreshTokenStatus status) {
        return RefreshToken.builder()
                .id(UUID.randomUUID())
                .user(user)
                .session(session)
                .tokenFamilyId(familyId)
                .tokenHash(TOKEN_HASH)
                .status(status)
                .createdAt(LocalDateTime.now().minusMinutes(30))
                .expiresAt(LocalDateTime.now().plusDays(7))
                .build();
    }

    private RefreshToken usedSecondsAgo(long seconds, RefreshTokenStatus successorStatus) {
        RefreshToken successor = token(successorStatus);
        successor.setTokenHash("successor-hash");
        RefreshToken current = token(RefreshTokenStatus.USED);
        current.setUsedAt(LocalDateTime.now().minusSeconds(seconds));
        current.setReplacedBy(successor);
        return current;
    }

    private void givenCurrent(RefreshToken current) {
        when(refreshTokenRepository.findByTokenHashWithLock(TOKEN_HASH)).thenReturn(Optional.of(current));
    }

    @Test
    @DisplayName("Token ACTIVE: rotate -> token cũ USED, cấp cặp token mới cùng family")
    void activeToken_rotates() {
        RefreshToken current = token(RefreshTokenStatus.ACTIVE);
        givenCurrent(current);

        RefreshRotationResult result = rotationService.rotate(TOKEN_HASH);

        assertThat(result.isReplayDetected()).isFalse();
        assertThat(result.getResponse().getAccessToken()).isEqualTo("new-access");
        assertThat(result.getResponse().getRefreshToken()).isEqualTo("new-refresh");
        assertThat(current.getStatus()).isEqualTo(RefreshTokenStatus.USED);
        assertThat(current.getReplacedBy()).isNotNull();
        assertThat(current.getReplacedBy().getTokenFamilyId()).isEqualTo(familyId);
    }

    @Test
    @DisplayName("Lỗi #5: dùng lại token vừa USED trong 10 giây (tab khác) -> chỉ cấp access token, không thu hồi phiên")
    void concurrentReuse_withinGrace_returnsAccessOnly() {
        RefreshToken current = usedSecondsAgo(2, RefreshTokenStatus.ACTIVE);
        givenCurrent(current);

        RefreshRotationResult result = rotationService.rotate(TOKEN_HASH);

        assertThat(result.isReplayDetected()).isFalse();
        assertThat(result.getResponse().getAccessToken()).isEqualTo("new-access");
        assertThat(result.getResponse().getRefreshToken()).isNull();
        assertThat(session.getStatus()).isEqualTo(SessionStatus.ACTIVE);
        verify(securityAuditService, never()).handleReplayAttack(any());
        verify(refreshTokenRepository, never()).save(any());
        verify(jwtService, never()).generateRefreshToken(any(), anyString());
    }

    @Test
    @DisplayName("Dùng lại token USED sau 10 giây -> Replay Attack, thu hồi phiên")
    void reuse_afterGrace_isReplay() {
        RefreshToken current = usedSecondsAgo(30, RefreshTokenStatus.ACTIVE);
        givenCurrent(current);

        RefreshRotationResult result = rotationService.rotate(TOKEN_HASH);

        assertThat(result.isReplayDetected()).isTrue();
        verify(securityAuditService).handleReplayAttack(session);
        verify(jwtService, never()).generateAccessToken(any(), any());
    }

    @Test
    @DisplayName("Token kế nhiệm cũng đã bị dùng -> Replay dù còn trong 10 giây")
    void reuse_withinGrace_successorAlreadyUsed_isReplay() {
        RefreshToken current = usedSecondsAgo(2, RefreshTokenStatus.USED);
        givenCurrent(current);

        RefreshRotationResult result = rotationService.rotate(TOKEN_HASH);

        assertThat(result.isReplayDetected()).isTrue();
        verify(securityAuditService).handleReplayAttack(session);
    }

    @Test
    @DisplayName("Token REVOKED (đã logout) -> luôn là Replay, không có ân hạn")
    void revokedToken_isReplay() {
        RefreshToken current = token(RefreshTokenStatus.REVOKED);
        current.setUsedAt(LocalDateTime.now().minusSeconds(1));
        givenCurrent(current);

        RefreshRotationResult result = rotationService.rotate(TOKEN_HASH);

        assertThat(result.isReplayDetected()).isTrue();
    }

    @Test
    @DisplayName("Token ACTIVE nhưng hết hạn -> expired")
    void expiredToken() {
        RefreshToken current = token(RefreshTokenStatus.ACTIVE);
        current.setExpiresAt(LocalDateTime.now().minusSeconds(1));
        givenCurrent(current);

        RefreshRotationResult result = rotationService.rotate(TOKEN_HASH);

        assertThat(result.isExpired()).isTrue();
        assertThat(current.getStatus()).isEqualTo(RefreshTokenStatus.EXPIRED);
    }
}
