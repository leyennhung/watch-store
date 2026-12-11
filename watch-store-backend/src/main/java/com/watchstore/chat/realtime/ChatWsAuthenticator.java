package com.watchstore.chat.realtime;

import com.watchstore.auth.entity.SessionStatus;
import com.watchstore.chat.config.ConditionalOnChatEnabled;
import com.watchstore.chat.constant.ChatPermissions;
import com.watchstore.security.jwt.JwtService;
import com.watchstore.security.service.AuthCacheService;
import com.watchstore.user.entity.User;
import com.watchstore.user.entity.UserStatus;
import io.jsonwebtoken.Claims;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.*;

/**
 * Xác thực access token cho WebSocket — ĐỘC LẬP với JwtAuthenticationFilter (không sửa, không sao chép filter).
 *
 * Chỉ gọi lại các phương thức công khai sẵn có, theo cùng chính sách với HTTP:
 * <ol>
 *     <li>{@link JwtService#extractTokenType}: chỉ chấp nhận ACCESS (từ chối REFRESH).</li>
 *     <li>{@link AuthCacheService#getSessionStatus}: session đăng nhập phải ACTIVE (chưa logout/thu hồi).</li>
 *     <li>{@link AuthCacheService#getUser} + {@link JwtService#isTokenValid}: chữ ký, hạn token, user ACTIVE,
 *         auth_version khớp (đổi mật khẩu/khóa tài khoản làm token cũ mất hiệu lực).</li>
 * </ol>
 * Role/permission lấy từ claims của token, giống hệt cách HTTP đang làm.
 * Không ghi token hay email ra log.
 */
@Slf4j
@Component
@ConditionalOnChatEnabled
@RequiredArgsConstructor
public class ChatWsAuthenticator {

    private final JwtService jwtService;
    private final AuthCacheService authCacheService;

    /** Lý do từ chối, được gửi về client trong STOMP ERROR frame. */
    public static final String UNAUTHORIZED = "CHAT_WS_UNAUTHORIZED";
    public static final String FORBIDDEN = "CHAT_WS_FORBIDDEN";
    public static final String TOO_MANY_SESSIONS = "CHAT_WS_TOO_MANY_SESSIONS";

    /**
     * Xác thực header {@code Authorization: Bearer <access token>} của frame CONNECT.
     *
     * @return principal nếu hợp lệ, {@code Optional.empty()} nếu không
     */
    public Optional<ChatPrincipal> authenticate(String authorizationHeader) {
        if (authorizationHeader == null || !authorizationHeader.startsWith("Bearer ")) {
            return Optional.empty();
        }
        String token = authorizationHeader.substring(7).trim();
        try {
            if (!"ACCESS".equals(jwtService.extractTokenType(token))) {
                return Optional.empty();
            }
            String sessionIdValue = jwtService.extractSessionId(token);
            if (sessionIdValue == null || sessionIdValue.isBlank()) {
                return Optional.empty();
            }
            UUID authSessionId = UUID.fromString(sessionIdValue);
            if (authCacheService.getSessionStatus(authSessionId) != SessionStatus.ACTIVE) {
                return Optional.empty();
            }
            String email = jwtService.extractUsername(token);
            User user = email == null ? null : authCacheService.getUser(email);
            if (user == null || user.getStatus() != UserStatus.ACTIVE || !jwtService.isTokenValid(token, user)) {
                return Optional.empty();
            }

            Set<String> authorities = new HashSet<>();
            List<?> roles = jwtService.extractClaim(token, claims -> claims.get("roles", List.class));
            if (roles != null) {
                roles.forEach(role -> authorities.add("ROLE_" + role));
            }
            List<?> permissions = jwtService.extractClaim(token, claims -> claims.get("permissions", List.class));
            if (permissions != null) {
                permissions.forEach(permission -> authorities.add(String.valueOf(permission)));
            }
            Date expiration = jwtService.extractClaim(token, Claims::getExpiration);

            return Optional.of(new ChatPrincipal(
                    user.getId(),
                    user.getEmail(),
                    authSessionId,
                    expiration == null ? null : expiration.toInstant(),
                    Set.copyOf(authorities)
            ));
        } catch (RuntimeException e) {
            log.debug("Từ chối STOMP CONNECT: {}", e.getClass().getSimpleName());
            return Optional.empty();
        }
    }

    /** Chỉ khách hàng và người có quyền hỗ trợ mới cần kết nối chat. */
    public boolean mayUseChat(ChatPrincipal principal) {
        return principal.isCustomer() || principal.isSupportAgent()
                || principal.authorities().contains(ChatPermissions.ROLE_ADMIN);
    }

    /** Kiểm tra lại: token chưa hết hạn và session đăng nhập vẫn ACTIVE (bắt kịp logout, thu hồi, khóa, đổi quyền). */
    public boolean isStillValid(ChatPrincipal principal) {
        if (principal.isExpired(Instant.now())) {
            return false;
        }
        try {
            return authCacheService.getSessionStatus(principal.authSessionId()) == SessionStatus.ACTIVE;
        } catch (RuntimeException e) {
            log.warn("Không kiểm tra được session của phiên WebSocket: {}", e.getClass().getSimpleName());
            return false;
        }
    }
}
