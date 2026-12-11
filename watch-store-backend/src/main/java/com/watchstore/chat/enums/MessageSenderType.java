package com.watchstore.chat.enums;

/** Vai trò của người gửi tại thời điểm gửi (được xác định ở server, không lấy từ client). */
public enum MessageSenderType {
    CUSTOMER,
    STAFF,
    ADMIN,
    SYSTEM;

    public boolean isSupportSide() {
        return this == STAFF || this == ADMIN;
    }
}
