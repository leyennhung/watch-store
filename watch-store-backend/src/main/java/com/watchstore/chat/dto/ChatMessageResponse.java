package com.watchstore.chat.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.watchstore.chat.enums.ChatMessageType;
import com.watchstore.chat.enums.MessageSenderType;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Tin nhắn trả về cho client (REST và WebSocket dùng chung).
 * {@code clientMessageId} chỉ có khi người xem chính là người gửi, dùng để ghép với tin nhắn optimistic.
 */
@Getter
@Builder
@JsonInclude(JsonInclude.Include.NON_NULL)
public class ChatMessageResponse {
    private Long id;
    private Long conversationId;
    private String clientMessageId;
    private MessageSenderType senderType;
    private ChatParticipantResponse sender;
    private boolean mine;
    private ChatMessageType messageType;
    private String content;
    private String systemEvent;
    private List<ChatAttachmentResponse> attachments;
    private LocalDateTime createdAt;
}
