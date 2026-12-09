package com.watchstore.user.dto.response;

import com.watchstore.user.entity.UserStatus;
import lombok.Builder;
import lombok.Data;

import java.util.UUID;

@Data
@Builder
public class UpdateUserStatusResponse {
    private UUID id;
    private String email;
    private String fullName;
    private UserStatus status;
}
