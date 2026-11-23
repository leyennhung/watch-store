package com.watchstore.auth.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.watchstore.auth.entity.RefreshToken;
import com.watchstore.auth.entity.RefreshTokenStatus;
import com.watchstore.auth.entity.SessionStatus;
import com.watchstore.auth.entity.UserSession;
import com.watchstore.auth.repository.RefreshTokenRepository;
import com.watchstore.auth.repository.SecurityEventRepository;
import com.watchstore.auth.repository.UserSessionRepository;
import com.watchstore.security.entity.SecurityEvent;
import com.watchstore.user.entity.User;
import com.watchstore.user.entity.UserStatus;
import com.watchstore.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Collection;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class SecurityAuditService {

    private final UserRepository userRepository;
    private final SecurityEventRepository securityEventRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final UserSessionRepository userSessionRepository;
    private final ObjectMapper objectMapper;

    // REQUIRES_NEW giúp commit độc lập lượt đếm và Lockout kể cả khi throw Exception
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void recordFailedLogin(User user, int attempts, boolean shouldLock, LocalDateTime lockTime) {
        user.setFailedLoginAttempts(attempts);
        user.setUpdatedAt(LocalDateTime.now());
        if (shouldLock) {
            user.setStatus(com.watchstore.user.entity.UserStatus.LOCKED);
            user.setLockedUntil(lockTime);
            logEventInternal(user, "LOGIN_LOCKOUT", "FAILURE", "Khóa tài khoản 15 phút do nhập sai " + attempts + " lần");
        } else {
            logEventInternal(user, "LOGIN_FAILED", "FAILURE", "Mật khẩu không chính xác. Số lần thử: " + attempts);
        }
        userRepository.save(user);
    }

    // REQUIRES_NEW giúp lưu SecurityEvent độc lập (không bị rollback khi ném Exception Replay/Expired Token)
    @Async
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void logSecurityEvent(User user, String eventType, String status, String details) {
        logEventInternal(user, eventType, status, details);
    }

    // Thu hồi toàn bộ Token Family và Session khi phát hiện Replay Attack
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public UUID handleReplayAttack(UUID tokenFamilyId) {

        LocalDateTime now = LocalDateTime.now();

        // 1. Tìm token để xác định Session ID
        List<UUID> sessionIds = refreshTokenRepository.findSessionIdsByTokenFamilyId(tokenFamilyId);

        if (sessionIds.size() != 1) {
            throw new IllegalStateException(
                    "Token Family không tồn tại hoặc không thuộc duy nhất một Session: "
                            + tokenFamilyId
            );
        }

        UUID sessionId = sessionIds.get(0);

        // 2. Khóa Session trước khi thu hồi
        UserSession session =
                userSessionRepository.findByIdWithLock(sessionId)
                        .orElseThrow(() -> new IllegalStateException(
                                "Không tìm thấy Session: " + sessionId
                        ));

        // 3. Đọc lại danh sách token sau khi khóa Session
        List<RefreshToken> familyTokens = refreshTokenRepository.findByTokenFamilyId(tokenFamilyId);

        // 4. Thu hồi các Refresh Token còn ACTIVE
        for (RefreshToken token : familyTokens) {
            if (token.getStatus() == RefreshTokenStatus.ACTIVE) {
                token.setStatus(RefreshTokenStatus.REVOKED);
                token.setRevokedAt(now);
            }
        }

        refreshTokenRepository.saveAll(familyTokens);

        // 5. Thu hồi Session
        session.setStatus(SessionStatus.REVOKED);
        session.setRevokedAt(now);

        userSessionRepository.save(session);

        // 6. Ghi Security Event
        User user = session.getUser();

        logEventInternal(
                user,
                "REPLAY_ATTACK_DETECTED",
                "ALERT",
                "Phát hiện sử dụng lại Refresh Token thuộc family: "
                        + tokenFamilyId
        );

        // 7. Trả Session ID để cập nhật Redis sau khi DB commit
        return sessionId;
    }

    private void logEventInternal(User user, String eventType, String status, String details) {
        String metadata;
        try {
            metadata = objectMapper.writeValueAsString(Map.of("status", status, "details", details));
        } catch (JsonProcessingException e) {
            throw new IllegalStateException("Không thể tạo metadata SecurityEvent", e);
        }

        SecurityEvent event = SecurityEvent.builder()
                .user(user)
                .eventType(eventType)
                .metadata(metadata)
                .createdAt(LocalDateTime.now())
                .build();

        securityEventRepository.save(event);
    }

    // Thu hồi toàn bộ session và refresh token của một user
    @Transactional(propagation = Propagation.MANDATORY)
    public void revokeAllSessions(User user, String reason) {
        LocalDateTime now = LocalDateTime.now();
        // 1. Tăng authVersion để vô hiệu hóa Access Token cũ
        user.setAuthVersion(user.getAuthVersion() + 1L);
        user.setUpdatedAt(now);
        userRepository.save(user);

        // 2. Tìm tất cả session ACTIVE
        List<UserSession> sessions =
                userSessionRepository.findByUser_IdAndStatus(
                        user.getId(),
                        SessionStatus.ACTIVE
                );

        // 3. Thu hồi session và refresh token thuộc session đó
        for (UserSession session : sessions) {
            session.setStatus(SessionStatus.REVOKED);
            session.setRevokedAt(now);
            List<RefreshToken> refreshTokens = refreshTokenRepository.findBySession_Id(session.getId());
            for (RefreshToken token : refreshTokens) {
                if (token.getStatus() == RefreshTokenStatus.ACTIVE) {
                    token.setStatus(RefreshTokenStatus.REVOKED);
                    token.setRevokedAt(now);
                }
            }
            refreshTokenRepository.saveAll(refreshTokens);
        }
        userSessionRepository.saveAll(sessions);
        // 4. Ghi nhận sự kiện bảo mật
        logEventInternal(
                user,
                "SESSIONS_REVOKED",
                "SUCCESS",
                reason
        );
    }

    @Transactional(propagation = Propagation.MANDATORY)
    public void revokeAllSessions(User user) {
        revokeAllSessions(user,
                "Thu hồi toàn bộ session do thay đổi thông tin bảo mật");
    }


    // Thu hồi session của nhiều user
    @Transactional(propagation = Propagation.MANDATORY)
    public void revokeAllSessions(Collection<User> users) {

        for (User user : users) {
            revokeAllSessions(user);
        }
    }

    // Ghi log
    @Transactional(propagation = Propagation.MANDATORY)
    public void recordAdminStatusChange(
            User targetUser,
            User admin,
            UserStatus oldStatus,
            UserStatus newStatus,
            String reason
    ) {
        String eventType = newStatus == UserStatus.LOCKED
                ? "ADMIN_ACCOUNT_LOCKED"
                : "ADMIN_ACCOUNT_UNLOCKED";

        String details =
                "Admin ID: " + admin.getId()
                        + "; Trạng thái cũ: " + oldStatus
                        + "; Trạng thái mới: " + newStatus
                        + "; Lý do: " + reason;

        logEventInternal(
                targetUser,
                eventType,
                "SUCCESS",
                details
        );
    }

}
