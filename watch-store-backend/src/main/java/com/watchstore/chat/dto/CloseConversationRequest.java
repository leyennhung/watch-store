package com.watchstore.chat.dto;

import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class CloseConversationRequest {

    @Size(max = 255, message = "Lý do tối đa 255 ký tự")
    private String reason;
}
