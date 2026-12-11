package com.watchstore.chat.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.Builder;
import lombok.Getter;

import java.util.UUID;

/**
 * Thông tin hiển thị của một người tham gia.
 * Với khách hàng xem nhân viên: chỉ có displayName dạng "Nhân viên hỗ trợ – Tên" và avatar,
 * không có id, email, số điện thoại.
 */
@Getter
@Builder
@JsonInclude(JsonInclude.Include.NON_NULL)
public class ChatParticipantResponse {
    private UUID id;
    private String displayName;
    private String email;
    private String avatarUrl;
}
