package com.watchstore.chat.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class MarkReadRequest {

    @NotNull(message = "lastReadMessageId là bắt buộc")
    @Positive(message = "lastReadMessageId không hợp lệ")
    private Long lastReadMessageId;
}
