package com.watchstore.chat.dto;

import lombok.Builder;
import lombok.Getter;

/** Thống kê nhanh cho trang quản lý chat, trong phạm vi người xem được phép. */
@Getter
@Builder
public class ChatStatsResponse {
    private long waiting;
    private long inProgress;
    private long resolved;
    private long closed;
    private long mineInProgress;
    private long supportUnread;
}
