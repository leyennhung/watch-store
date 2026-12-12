package com.watchstore.chat.realtime;

import com.watchstore.chat.config.ConditionalOnChatEnabled;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.simp.SimpMessageHeaderAccessor;
import org.springframework.messaging.simp.SimpMessageType;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.CloseStatus;

import java.time.Instant;

/**
 * Kiểm tra trên clientOutboundChannel, TRƯỚC khi giao mỗi event cho client.
 *
 * Không chỉ dựa vào lần xác thực lúc CONNECT: nếu access token đã hết hạn hoặc session đăng nhập
 * không còn ACTIVE (logout, logout mọi thiết bị, đổi mật khẩu, bị khóa, đổi quyền — các luồng hiện có
 * đều thu hồi session), event bị hủy và kết nối bị đóng.
 * Session được kiểm tra lại trước MỌI frame mang dữ liệu (một lần đọc Redis): trước đây việc kiểm tra bị giãn
 * cách 10 giây nên event đầu tiên sau khi đăng xuất/bị khóa/bị thu hồi quyền vẫn được gửi (đã tái hiện khi kiểm thử).
 */
@Component
@ConditionalOnChatEnabled
@RequiredArgsConstructor
public class ChatStompOutboundInterceptor implements ChannelInterceptor {

    private final ChatWsSessionRegistry registry;
    private final ChatWsAuthenticator authenticator;

    @Override
    public Message<?> preSend(Message<?> message, MessageChannel channel) {
        // Đọc bằng SimpMessageHeaderAccessor: message do broker gửi xuống mang SimpMessageHeaderAccessor,
        // KHÔNG phải StompHeaderAccessor. Trước đây getAccessor(..., StompHeaderAccessor.class) trả về null
        // nên mọi event được gửi đi mà không kiểm tra (đã tái hiện khi kiểm thử đăng xuất/khóa tài khoản).
        if (SimpMessageHeaderAccessor.getMessageType(message.getHeaders()) != SimpMessageType.MESSAGE) {
            // CONNECT_ACK, heartbeat, DISCONNECT_ACK...: không mang dữ liệu nghiệp vụ.
            return message;
        }
        ChatWsSessionRegistry.Entry entry = registry.get(SimpMessageHeaderAccessor.getSessionId(message.getHeaders()));
        if (entry == null || entry.principal() == null) {
            return null;
        }
        ChatPrincipal principal = entry.principal();
        Instant now = Instant.now();
        if (principal.isExpired(now)) {
            registry.close(entry.sessionId(), CloseStatus.POLICY_VIOLATION);
            return null;
        }
        if (!authenticator.isStillValid(principal)) {
            registry.close(entry.sessionId(), CloseStatus.POLICY_VIOLATION);
            return null;
        }
        entry.markValidated(now);
        return message;
    }
}
