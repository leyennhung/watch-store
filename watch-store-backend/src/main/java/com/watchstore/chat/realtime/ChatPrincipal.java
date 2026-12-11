package com.watchstore.chat.realtime;

import com.watchstore.chat.constant.ChatPermissions;

import java.security.Principal;
import java.time.Instant;
import java.util.Set;
import java.util.UUID;

/**
 * Principal của một phiên WebSocket, được tạo ở bước STOMP CONNECT sau khi access token hợp lệ.
 * {@link #getName()} trả về userId nên user destination ({@code /user/{userId}/queue/...}) luôn đúng người.
 *
 * @param authSessionId session đăng nhập (claim session_id) để kiểm tra thu hồi định kỳ
 * @param expiresAt     thời điểm hết hạn của access token dùng khi CONNECT
 */
public record ChatPrincipal(
        UUID userId,
        String email,
        UUID authSessionId,
        Instant expiresAt,
        Set<String> authorities
) implements Principal {

    @Override
    public String getName() {
        return userId.toString();
    }

    public boolean isSupervisor() {
        return authorities.contains(ChatPermissions.ROLE_ADMIN)
                || authorities.contains(ChatPermissions.CUSTOMER_SUPPORT_MANAGE);
    }

    public boolean isSupportAgent() {
        return isSupervisor() || authorities.contains(ChatPermissions.CUSTOMER_SUPPORT);
    }

    public boolean isCustomer() {
        return authorities.contains(ChatPermissions.ROLE_CUSTOMER);
    }

    public boolean isExpired(Instant now) {
        return expiresAt == null || !expiresAt.isAfter(now);
    }

    @Override
    public String toString() {
        // Không in email/token ra log.
        return "ChatPrincipal[" + userId + "]";
    }
}
