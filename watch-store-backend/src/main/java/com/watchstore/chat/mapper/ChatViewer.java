package com.watchstore.chat.mapper;

import java.util.UUID;

/**
 * Góc nhìn khi chuyển entity sang DTO.
 * customerView = true: khách hàng xem (ẩn thông tin nội bộ của nhân viên).
 * userId = null: phát lên topic (không xác định người xem cụ thể).
 */
public record ChatViewer(UUID userId, boolean customerView) {

    public static ChatViewer customer(UUID userId) {
        return new ChatViewer(userId, true);
    }

    public static ChatViewer support(UUID userId) {
        return new ChatViewer(userId, false);
    }

    public static ChatViewer supportTopic() {
        return new ChatViewer(null, false);
    }
}
