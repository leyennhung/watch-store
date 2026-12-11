package com.watchstore.chat.event;

/** Phát trong transaction lưu tin nhắn; chỉ được đẩy qua WebSocket sau khi commit thành công. */
public record ChatMessageCreatedEvent(Long conversationId, Long messageId) {
}
