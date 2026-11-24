package com.watchstore.chat.dto;

import com.watchstore.chat.entity.MessageType;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ChatMessageRequest {

    @NotNull(message = "conversationId không được để trống")
    private Long conversationId;

    private String clientMessageId;

    private String content;

    @Builder.Default
    private MessageType messageType = MessageType.TEXT;

    private String attachmentUrl;
}
