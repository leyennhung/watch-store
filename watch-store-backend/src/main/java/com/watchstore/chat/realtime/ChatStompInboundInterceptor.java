package com.watchstore.chat.realtime;

import com.watchstore.chat.config.ChatBackgroundScheduler;
import com.watchstore.chat.config.ChatProperties;
import com.watchstore.chat.config.ConditionalOnChatEnabled;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.MessageDeliveryException;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.messaging.support.MessageHeaderAccessor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.CloseStatus;

import java.security.Principal;
import java.time.Duration;
import java.time.Instant;

/**
 * Kiểm soát mọi frame STOMP từ client (clientInboundChannel).
 *
 * <ul>
 *     <li>CONNECT: xác thực access token (ChatWsAuthenticator), gắn principal, giới hạn số phiên mỗi người.</li>
 *     <li>SUBSCRIBE: chỉ cho phép danh sách destination cố định và kiểm tra quyền + session còn hiệu lực.
 *         Không có topic theo từng hội thoại, nên không thể nghe lén hội thoại khác bằng cách đoán id.</li>
 *     <li>SEND: bị chặn hoàn toàn trong MVP (gửi tin đi qua REST); client không thể publish vào broker.</li>
 *     <li>Mọi frame khác ngoài UNSUBSCRIBE/DISCONNECT/heartbeat đều bị từ chối.</li>
 * </ul>
 * Khi từ chối, Spring gửi STOMP ERROR (message là mã lỗi, không chứa thông tin nhạy cảm), sau đó server đóng kết nối.
 */
@Slf4j
@Component
@ConditionalOnChatEnabled
@RequiredArgsConstructor
public class ChatStompInboundInterceptor implements ChannelInterceptor {

    private static final Duration CLOSE_AFTER_ERROR = Duration.ofMillis(500);

    private final ChatWsAuthenticator authenticator;
    private final ChatWsSessionRegistry registry;
    private final ChatProperties properties;
    private final ChatBackgroundScheduler scheduler;

    @Override
    public Message<?> preSend(Message<?> message, MessageChannel channel) {
        StompHeaderAccessor accessor = MessageHeaderAccessor.getAccessor(message, StompHeaderAccessor.class);
        if (accessor == null) {
            return message;
        }
        StompCommand command = accessor.getCommand();
        if (command == null) {
            // Heartbeat hoặc message nội bộ không có command.
            return message;
        }
        String sessionId = accessor.getSessionId();

        switch (command) {
            case CONNECT, STOMP -> handleConnect(accessor, sessionId);
            case SUBSCRIBE -> handleSubscribe(accessor, sessionId);
            case UNSUBSCRIBE, DISCONNECT -> {
                // Luôn cho phép hủy đăng ký và ngắt kết nối.
            }
            default -> reject(sessionId, ChatWsAuthenticator.FORBIDDEN);
        }
        return message;
    }

    private void handleConnect(StompHeaderAccessor accessor, String sessionId) {
        ChatPrincipal principal = authenticator.authenticate(accessor.getFirstNativeHeader("Authorization"))
                .orElse(null);
        if (principal == null || !authenticator.mayUseChat(principal)) {
            reject(sessionId, ChatWsAuthenticator.UNAUTHORIZED);
            return;
        }
        if (registry.countAuthenticated(principal.userId()) >= properties.getWebsocket().getMaxSessionsPerUser()) {
            reject(sessionId, ChatWsAuthenticator.TOO_MANY_SESSIONS);
            return;
        }
        UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(
                principal, null,
                principal.authorities().stream().map(SimpleGrantedAuthority::new).toList());
        accessor.setUser(authentication);
        registry.attachPrincipal(sessionId, principal);
    }

    private void handleSubscribe(StompHeaderAccessor accessor, String sessionId) {
        ChatPrincipal principal = principalOf(accessor.getUser());
        ChatWsSessionRegistry.Entry entry = registry.get(sessionId);
        if (principal == null || entry == null || entry.principal() == null) {
            reject(sessionId, ChatWsAuthenticator.UNAUTHORIZED);
            return;
        }
        if (!authenticator.isStillValid(principal)) {
            reject(sessionId, ChatWsAuthenticator.UNAUTHORIZED);
            return;
        }
        entry.markValidated(Instant.now());

        String destination = accessor.getDestination();
        boolean allowed = destination != null && (
                ChatDestinations.PERSONAL.contains(destination)
                        || (ChatDestinations.TOPIC_QUEUE.equals(destination) && principal.isSupportAgent())
                        || (ChatDestinations.TOPIC_MONITOR.equals(destination) && principal.isSupervisor()));
        if (!allowed) {
            reject(sessionId, ChatWsAuthenticator.FORBIDDEN);
        }
    }

    static ChatPrincipal principalOf(Principal user) {
        if (user instanceof UsernamePasswordAuthenticationToken token && token.getPrincipal() instanceof ChatPrincipal p) {
            return p;
        }
        return user instanceof ChatPrincipal p ? p : null;
    }

    /** Ném lỗi để Spring trả STOMP ERROR, rồi đóng kết nối sau một khoảng ngắn (để ERROR frame kịp gửi đi). */
    private void reject(String sessionId, String reason) {
        if (sessionId != null) {
            scheduler.taskScheduler().schedule(
                    () -> registry.close(sessionId, CloseStatus.POLICY_VIOLATION),
                    Instant.now().plus(CLOSE_AFTER_ERROR));
        }
        throw new MessageDeliveryException(reason);
    }
}
