package com.watchstore.chat.dto;

import com.watchstore.chat.entity.MessageType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ChatMessageResponse {

    private Long id;
    private Long conversationId;
    private UUID senderId;
    private String senderName;
    private String senderRole;
    private MessageType messageType;
    private String content;
    private String attachmentUrl;
    private String clientMessageId;
    private LocalDateTime createdAt;
}
