package com.watchstore.chat.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

/** Một mục trong lịch sử xử lý (phân công/chuyển giao hoặc đổi trạng thái). Chỉ dành cho STAFF/ADMIN. */
@Getter
@Builder
@JsonInclude(JsonInclude.Include.NON_NULL)
public class ChatHistoryEntryResponse {
    /** Định danh ổn định của mục (ví dụ "A-12" cho phân công, "S-5" cho đổi trạng thái), dùng làm key hiển thị. */
    private String id;
    /** ASSIGNMENT hoặc STATUS. */
    private String kind;
    private String action;
    private String fromStatus;
    private String toStatus;
    private ChatParticipantResponse actor;
    private ChatParticipantResponse previousStaff;
    private ChatParticipantResponse newStaff;
    private String reason;
    private LocalDateTime at;
}
