package com.watchstore.role.controller;

import com.watchstore.role.dto.response.AdminPermissionResponse;
import com.watchstore.role.repository.PermissionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Comparator;
import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/mgmt/permissions")
@PreAuthorize("hasAuthority('ROLE_ADMIN')")
public class AdminPermissionController {

    private final PermissionRepository permissionRepository;

    @GetMapping
    public List<AdminPermissionResponse> getAll() {
        return permissionRepository.findAll().stream()
                .map(p -> new AdminPermissionResponse(
                        p.getId(), p.getName(), p.getDescription()
                ))
                .sorted(Comparator.comparing(AdminPermissionResponse::getName))
                .toList();
    }
}