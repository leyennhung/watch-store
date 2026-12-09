package com.watchstore.auth.service;

import com.watchstore.auth.dto.response.LoginResponse;
import com.watchstore.auth.dto.response.RefreshRotationResult;
import com.watchstore.auth.entity.RefreshToken;
import com.watchstore.auth.entity.RefreshTokenStatus;
import com.watchstore.auth.entity.SessionStatus;
import com.watchstore.auth.entity.UserSession;
import com.watchstore.auth.repository.RefreshTokenRepository;
import com.watchstore.auth.repository.UserSessionRepository;
import com.watchstore.common.exception.AppException;
import com.watchstore.common.exception.ErrorCode;
import com.watchstore.role.entity.Permission;
import com.watchstore.role.entity.Role;
import com.watchstore.security.jwt.JwtService;
import com.watchstore.user.entity.User;
import com.watchstore.user.entity.UserStatus;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import com.watchstore.security.service.AuthCacheService;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.LocalDateTime;
import java.util.HexFormat;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class RefreshTokenRotationService {

    private final RefreshTokenRepository refreshTokenRepository;
    private final UserSessionRepository userSessionRepository;
    private final JwtService jwtService;
    private final SecurityAuditService securityAuditService;
    private final AuthCacheService authCacheService;

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public RefreshRotationResult rotate(String tokenHash) {

        // 1. Chỉ lấy Session ID, không tải RefreshToken entity
        UUID sessionId =
                refreshTokenRepository.findSessionIdByTokenHash(tokenHash)
                        .orElseThrow(() -> new AppException(
                                ErrorCode.INVALID_TOKEN,
                                "Refresh Token không tồn tại"
                        ));

//  Khóa session trước
        UserSession session =
                userSessionRepository.findByIdWithLock(sessionId)
                        .orElseThrow(() -> new AppException(
                                ErrorCode.UNAUTHORIZED,
                                "Session không tồn tại"
                        ));

//  Khóa refresh token sau
        RefreshToken currentToken =
                refreshTokenRepository.findByTokenHashWithLock(tokenHash)
                        .orElseThrow(() -> new AppException(
                                ErrorCode.INVALID_TOKEN,
                                "Refresh Token không tồn tại"
                        ));

        User user = currentToken.getUser();
        LocalDateTime now = LocalDateTime.now();

// 1. Kiểm tra trạng thái User
        if (user.getStatus() != UserStatus.ACTIVE) {
            throw new AppException(
                    ErrorCode.ACCOUNT_NOT_ACTIVE,
                    "Tài khoản không còn được phép đăng nhập"
            );
        }

// 2. Kiểm tra Session
        if (session.getStatus() != SessionStatus.ACTIVE
                || !session.getExpiresAt().isAfter(now)) {

            throw new AppException(
                    ErrorCode.UNAUTHORIZED,
                    "Phiên đăng nhập không còn hoạt động"
            );
        }

// 3. Phát hiện Replay Attack
        if (currentToken.getStatus() == RefreshTokenStatus.USED
                || currentToken.getStatus() == RefreshTokenStatus.REVOKED) {

            // Thu hồi ngay trong transaction đang giữ khóa Session
            securityAuditService.handleReplayAttack(session);

            // Cập nhật Redis sau khi database commit
            TransactionSynchronizationManager.registerSynchronization(
                    new TransactionSynchronization() {
                        @Override
                        public void afterCommit() {
                            authCacheService.revokeSession(sessionId);
                        }
                    }
            );

            return RefreshRotationResult.replay(
                    currentToken.getTokenFamilyId()
            );
        }

// 4. Kiểm tra Refresh Token hết hạn
        if (currentToken.getStatus() == RefreshTokenStatus.EXPIRED
                || !currentToken.getExpiresAt().isAfter(now)) {

            currentToken.setStatus(RefreshTokenStatus.EXPIRED);

            return RefreshRotationResult.expiredResult();
        }

// 5. Chỉ cho phép Token ACTIVE thực hiện rotation
        if (currentToken.getStatus() != RefreshTokenStatus.ACTIVE) {
            throw new AppException(
                    ErrorCode.INVALID_TOKEN,
                    "Refresh Token không còn hợp lệ"
            );
        }

        // 5. Đánh dấu token cũ là USED
        currentToken.setStatus(RefreshTokenStatus.USED);
        currentToken.setUsedAt(now);

        // 6. Tạo token mới
        String newAccessToken =
                jwtService.generateAccessToken(user, session.getId());

        String newRawRefreshToken =
                jwtService.generateRefreshToken(
                        user,
                        currentToken.getTokenFamilyId().toString()
                );

        String newTokenHash = hashSha256(newRawRefreshToken);

        RefreshToken newRefreshToken = RefreshToken.builder()
                .user(user)
                .session(session)
                .tokenFamilyId(currentToken.getTokenFamilyId())
                .tokenHash(newTokenHash)
                .status(RefreshTokenStatus.ACTIVE)
                .createdAt(now)
                .expiresAt(now.plusDays(7))
                .build();

        RefreshToken savedNewToken =
                refreshTokenRepository.save(newRefreshToken);

        // 7. Liên kết token cũ với token mới
        currentToken.setReplacedBy(savedNewToken);
        refreshTokenRepository.save(currentToken);

        // 8. Cập nhật session
        session.setLastUsedAt(now);
        userSessionRepository.save(session);

        // 9. Tạo response
        // Giữ nguyên logic lấy role/permission hiện có
        Set<String> roles = getUserRoles(user);
        Set<String> permissions = getUserPermissions(user);

        LoginResponse response = LoginResponse.builder()
                .accessToken(newAccessToken)
                .refreshToken(newRawRefreshToken)
                .tokenType("Bearer")
                .userId(user.getId())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .roles(roles)
                .permissions(permissions)
                .build();

        return RefreshRotationResult.success(response);
    }

    private String hashSha256(String data) {
        try {
            MessageDigest digest =
                    MessageDigest.getInstance("SHA-256");

            byte[] hash = digest.digest(
                    data.getBytes(StandardCharsets.UTF_8)
            );

            return HexFormat.of().formatHex(hash);

        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(
                    "SHA-256 không khả dụng", e
            );
        }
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