package com.watchstore.chat.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class CreateConversationResponse {
    private ConversationResponse conversation;
    private ChatMessageResponse message;
}
