package com.watchstore.chat.event;

/** Một phía (khách hàng hoặc đội hỗ trợ) đã đọc tới {@code lastReadMessageId}. */
public record ChatMessageReadEvent(Long conversationId, boolean customerSide, Long lastReadMessageId) {
}
