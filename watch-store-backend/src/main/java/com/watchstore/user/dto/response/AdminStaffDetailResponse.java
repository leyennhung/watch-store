package com.watchstore.user.dto.response;

import com.watchstore.user.entity.UserStatus;
import lombok.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminStaffDetailResponse {

    private UUID id;
    private String email;
    private String fullName;
    private String phone;
    private UserStatus status;
    private boolean emailVerified;
    private List<String> roles;
    private LocalDateTime createdAt;
    private LocalDateTime lastLoginAt;
    private List<PermissionInfo> permissions;
    private List<LoginSessionInfo> loginSessions;

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PermissionInfo {
        private Long id;
        private String name;
        private String description;
    }

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class LoginSessionInfo {
        private UUID id;
        private LocalDateTime createdAt;
        private LocalDateTime lastUsedAt;
        private LocalDateTime expiresAt;
        private String status;
        private String ipAddress;
        private String userAgent;
    }
}