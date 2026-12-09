package com.watchstore.chat.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AssignConversationRequest {

    private UUID staffId; // Nếu null: tiếp nhận cho chính mình; nếu có giá trị: admin phân công cho staff này
    private String reason;
}
