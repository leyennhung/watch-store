package com.watchstore.auth.dto.response;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
public class RegisterResponse {
    private UUID userId;
    private String email;
    private String fullName;
    private String status;
    private String message;
    private LocalDateTime createdAt;
}
