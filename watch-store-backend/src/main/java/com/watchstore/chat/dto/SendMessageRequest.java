package com.watchstore.chat.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.ArrayList;
import java.util.List;

/**
 * Gửi tin nhắn. {@code clientMessageId} do client sinh (UUID) và giữ nguyên khi gửi lại,
 * dùng làm khóa idempotency cùng với người gửi.
 */
@Getter
@Setter
@NoArgsConstructor
public class SendMessageRequest {

    @NotBlank(message = "clientMessageId là bắt buộc")
    @Pattern(regexp = "^[0-9a-fA-F-]{36}$", message = "clientMessageId không hợp lệ")
    private String clientMessageId;

    private String content;

    @Size(max = 10, message = "Quá nhiều tệp đính kèm")
    private List<Long> attachmentIds = new ArrayList<>();
}
