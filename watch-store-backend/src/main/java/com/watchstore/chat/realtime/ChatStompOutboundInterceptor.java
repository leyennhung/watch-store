package com.watchstore.chat.realtime;

import com.watchstore.chat.config.ChatProperties;
import com.watchstore.chat.config.ConditionalOnChatEnabled;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.messaging.support.MessageHeaderAccessor;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.CloseStatus;

import java.time.Instant;

/**
 * Kiểm tra trên clientOutboundChannel, TRƯỚC khi giao mỗi event cho client.
 *
 * Không chỉ dựa vào lần xác thực lúc CONNECT: nếu access token đã hết hạn hoặc session đăng nhập
 * không còn ACTIVE (logout, logout mọi thiết bị, đổi mật khẩu, bị khóa, đổi quyền — các luồng hiện có
 * đều thu hồi session), event bị hủy và kết nối bị đóng.
 * Trạng thái session được kiểm tra lại tối đa mỗi {@code app.chat.websocket.revalidate-after} (mặc định 10 giây).
 */
@Component
@ConditionalOnChatEnabled
@RequiredArgsConstructor
public class ChatStompOutboundInterceptor implements ChannelInterceptor {

    private final ChatWsSessionRegistry registry;
    private final ChatWsAuthenticator authenticator;
    private final ChatProperties properties;

    @Override
    public Message<?> preSend(Message<?> message, MessageChannel channel) {
        StompHeaderAccessor accessor = MessageHeaderAccessor.getAccessor(message, StompHeaderAccessor.class);
        if (accessor == null || accessor.getCommand() != StompCommand.MESSAGE) {
            // CONNECTED, ERROR, RECEIPT, heartbeat: không mang dữ liệu nghiệp vụ.
            return message;
        }
        ChatWsSessionRegistry.Entry entry = registry.get(accessor.getSessionId());
        if (entry == null || entry.principal() == null) {
            return null;
        }
        ChatPrincipal principal = entry.principal();
        Instant now = Instant.now();
        if (principal.isExpired(now)) {
            registry.close(entry.sessionId(), CloseStatus.POLICY_VIOLATION);
            return null;
        }
        Instant last = entry.lastValidatedAt();
        if (last == null || last.plus(properties.getWebsocket().getRevalidateAfter()).isBefore(now)) {
            if (!authenticator.isStillValid(principal)) {
                registry.close(entry.sessionId(), CloseStatus.POLICY_VIOLATION);
                return null;
            }
            entry.markValidated(now);
        }
        return message;
    }
}
