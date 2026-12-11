package com.watchstore.chat.realtime;

import com.watchstore.chat.enums.ChatEventType;

import java.time.Instant;

/**
 * Định dạng chung của mọi event realtime.
 * Chỉ chứa metadata cần thiết; không bao giờ chứa token, binary, Base64 hay URL tải tệp.
 */
public record ChatEventEnvelope(ChatEventType type, Long conversationId, Instant occurredAt, Object data) {

    public static ChatEventEnvelope of(ChatEventType type, Long conversationId, Object data) {
        return new ChatEventEnvelope(type, conversationId, Instant.now(), data);
    }
}
