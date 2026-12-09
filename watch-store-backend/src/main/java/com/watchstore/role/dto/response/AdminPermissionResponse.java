package com.watchstore.role.dto.response;

import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminPermissionResponse {
    private Long id;
    private String name;
    private String description;
}
