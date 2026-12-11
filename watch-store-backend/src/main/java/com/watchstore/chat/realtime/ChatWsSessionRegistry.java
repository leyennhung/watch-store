package com.watchstore.chat.realtime;

import com.watchstore.chat.config.ConditionalOnChatEnabled;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.WebSocketHandler;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.WebSocketHandlerDecorator;

import java.io.IOException;
import java.time.Instant;
import java.util.Collection;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Danh sách phiên WebSocket đang mở (trong bộ nhớ, phù hợp mô hình một instance backend).
 *
 * Mỗi phiên lưu WebSocketSession (để server chủ động đóng) và ChatPrincipal sau khi CONNECT thành công.
 * Khóa là WebSocketSession id, trùng với simpSessionId mà Spring STOMP dùng trong header message.
 */
@Slf4j
@Component
@ConditionalOnChatEnabled
public class ChatWsSessionRegistry {

    private final Map<String, Entry> sessions = new ConcurrentHashMap<>();

    public static final class Entry {
        private final WebSocketSession session;
        private final Instant openedAt = Instant.now();
        private volatile ChatPrincipal principal;
        /** Lần gần nhất xác nhận session đăng nhập còn ACTIVE (dùng để giới hạn tần suất kiểm tra). */
        private volatile Instant lastValidatedAt;

        Entry(WebSocketSession session) {
            this.session = session;
        }

        public ChatPrincipal principal() {
            return principal;
        }

        public Instant openedAt() {
            return openedAt;
        }

        public Instant lastValidatedAt() {
            return lastValidatedAt;
        }

        public void markValidated(Instant at) {
            this.lastValidatedAt = at;
        }

        public String sessionId() {
            return session.getId();
        }
    }

    /** Bọc WebSocketHandler để biết khi nào kết nối mở/đóng. */
    public WebSocketHandler decorate(WebSocketHandler handler) {
        return new WebSocketHandlerDecorator(handler) {
            @Override
            public void afterConnectionEstablished(WebSocketSession session) throws Exception {
                sessions.put(session.getId(), new Entry(session));
                super.afterConnectionEstablished(session);
            }

            @Override
            public void afterConnectionClosed(WebSocketSession session, CloseStatus closeStatus) throws Exception {
                sessions.remove(session.getId());
                super.afterConnectionClosed(session, closeStatus);
            }
        };
    }

    public Entry get(String sessionId) {
        return sessionId == null ? null : sessions.get(sessionId);
    }

    public Collection<Entry> all() {
        return sessions.values();
    }

    /** Gắn principal sau khi CONNECT hợp lệ. */
    public void attachPrincipal(String sessionId, ChatPrincipal principal) {
        Entry entry = sessions.get(sessionId);
        if (entry != null) {
            entry.principal = principal;
            entry.lastValidatedAt = Instant.now();
        }
    }

    /** Số phiên đã xác thực của một người dùng (giới hạn nhiều tab/thiết bị). */
    public long countAuthenticated(UUID userId) {
        return sessions.values().stream()
                .filter(e -> e.principal != null && e.principal.userId().equals(userId))
                .count();
    }

    /**
     * Đóng phiên phía server (token hết hạn, session bị thu hồi, quyền thay đổi...).
     * Client sẽ nhận sự kiện đóng kết nối và tự kết nối lại bằng token mới nếu còn hợp lệ.
     */
    public void close(String sessionId, CloseStatus status) {
        Entry entry = sessions.remove(sessionId);
        if (entry == null) {
            return;
        }
        try {
            if (entry.session.isOpen()) {
                entry.session.close(status);
            }
        } catch (IOException | RuntimeException e) {
            log.debug("Không đóng được phiên WebSocket {}: {}", sessionId, e.getMessage());
        }
    }
}
