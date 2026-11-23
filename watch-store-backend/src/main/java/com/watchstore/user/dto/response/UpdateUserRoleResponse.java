package com.watchstore.user.dto.response;

import lombok.*;

import java.util.List;
import java.util.UUID;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UpdateUserRoleResponse {
    private UUID id;
    private String email;
    private String fullName;
    private List<String> roles;
}
