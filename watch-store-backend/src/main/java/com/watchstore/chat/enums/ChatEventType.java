package com.watchstore.chat.enums;

/** Loại sự kiện realtime gửi qua WebSocket. */
public enum ChatEventType {
    MESSAGE_CREATED,
    MESSAGE_READ,
    CONVERSATION_CREATED,
    CONVERSATION_ASSIGNED,
    CONVERSATION_TRANSFERRED,
    CONVERSATION_STATUS_CHANGED,
    UNREAD_COUNT_UPDATED
}
