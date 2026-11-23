package com.watchstore.user.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import lombok.*;

@Data
@Getter
@Setter
public class UpdateUserRoleRequest {
    @NotBlank(message = "Vai trò không được để trống")
    private String role;
}
