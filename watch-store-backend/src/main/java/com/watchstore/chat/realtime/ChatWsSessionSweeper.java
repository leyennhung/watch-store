package com.watchstore.chat.realtime;

import com.watchstore.chat.config.ChatBackgroundScheduler;
import com.watchstore.chat.config.ChatProperties;
import com.watchstore.chat.config.ConditionalOnChatEnabled;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.CloseStatus;

import java.time.Duration;
import java.time.Instant;

/**
 * Quét định kỳ (mặc định 30 giây) các phiên WebSocket, kể cả phiên đang không nhận event:
 * đóng phiên có token hết hạn hoặc session đăng nhập không còn ACTIVE,
 * và phiên mở kết nối nhưng không CONNECT hợp lệ.
 */
@Slf4j
@Component
@ConditionalOnChatEnabled
@RequiredArgsConstructor
public class ChatWsSessionSweeper {

    private static final Duration UNAUTHENTICATED_GRACE = Duration.ofSeconds(15);

    private final ChatWsSessionRegistry registry;
    private final ChatWsAuthenticator authenticator;
    private final ChatBackgroundScheduler scheduler;
    private final ChatProperties properties;

    @EventListener(ApplicationReadyEvent.class)
    public void register() {
        // Chu kỳ theo app.chat.websocket.revalidate-after: phiên không có event vẫn bị đóng sớm sau khi mất hiệu lực.
        scheduler.scheduleWithFixedDelay("ws-session-sweep", this::sweep, properties.getWebsocket().getRevalidateAfter());
    }

    void sweep() {
        Instant now = Instant.now();
        int closed = 0;
        for (ChatWsSessionRegistry.Entry entry : registry.all()) {
            ChatPrincipal principal = entry.principal();
            boolean invalid = principal == null
                    ? entry.openedAt().plus(UNAUTHENTICATED_GRACE).isBefore(now)
                    : !authenticator.isStillValid(principal);
            if (invalid) {
                registry.close(entry.sessionId(), CloseStatus.POLICY_VIOLATION);
                closed++;
            } else if (principal != null) {
                entry.markValidated(now);
            }
        }
        if (closed > 0) {
            log.info("Đã đóng {} phiên WebSocket chat không còn hợp lệ", closed);
        }
    }
}
