package com.watchstore.chat.service;

import com.watchstore.chat.dto.PresenceEvent;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.util.Collections;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Slf4j
@Service
@RequiredArgsConstructor
public class PresenceService {

    private final SimpMessagingTemplate messagingTemplate;

    // Lưu trữ userId -> danh sách các WebSocket sessionId của người đó (nhiều tab)
    private final Map<UUID, Set<String>> userSessions = new ConcurrentHashMap<>();

    public void handleConnected(UUID userId, String sessionId) {
        if (userId == null || sessionId == null) return;

        Set<String> sessions = userSessions.computeIfAbsent(
                userId,
                k -> Collections.newSetFromMap(new ConcurrentHashMap<>())
        );

        boolean isFirstSession = sessions.isEmpty();
        sessions.add(sessionId);

        // Chỉ phát ONLINE khi đây là tab đầu tiên kết nối
        if (isFirstSession) {
            log.info("User {} is now ONLINE", userId);
            broadcastPresence(userId, "ONLINE");
        }
    }

    public void handleDisconnected(UUID userId, String sessionId) {
        if (userId == null || sessionId == null) return;

        Set<String> sessions = userSessions.get(userId);
        if (sessions != null) {
            sessions.remove(sessionId);

            // Khi tất cả các tab đều đóng -> OFFLINE
            if (sessions.isEmpty()) {
                userSessions.remove(userId);
                log.info("User {} is now OFFLINE", userId);
                broadcastPresence(userId, "OFFLINE");
            }
        }
    }

    public boolean isUserOnline(UUID userId) {
        if (userId == null) return false;
        Set<String> sessions = userSessions.get(userId);
        return sessions != null && !sessions.isEmpty();
    }

    private void broadcastPresence(UUID userId, String status) {
        try {
            messagingTemplate.convertAndSend(
                    "/topic/chat/presence",
                    new PresenceEvent(userId, status)
            );
        } catch (Exception e) {
            log.warn("Không thể broadcast presence cho user {}: {}", userId, e.getMessage());
        }
    }
}
