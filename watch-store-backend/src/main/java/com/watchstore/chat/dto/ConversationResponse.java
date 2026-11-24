package com.watchstore.chat.dto;

import com.watchstore.chat.entity.ConversationStatus;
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
public class ConversationResponse {

    private Long id;
    private UUID customerId;
    private String customerName;
    private String customerEmail;
    private UUID assignedStaffId;
    private String assignedStaffName;
    private ConversationStatus status;
    private String lastMessagePreview;
    private LocalDateTime lastMessageAt;
    private UUID lastMessageSenderId;
    private LocalDateTime closedAt;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
