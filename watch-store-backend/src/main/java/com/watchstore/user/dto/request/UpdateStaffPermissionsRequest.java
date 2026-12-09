package com.watchstore.user.dto.request;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.util.Set;

@Getter
@Setter
public class UpdateStaffPermissionsRequest {

    @NotNull(message = "Danh sách quyền không được null")
    private Set<Long> permissionIds;
}