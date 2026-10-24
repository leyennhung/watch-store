package com.watchstore.user.controller;

import com.watchstore.role.entity.Role;
import com.watchstore.user.dto.response.UserProfileResponse;
import com.watchstore.user.entity.User;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/v1/users")
public class UserController {

    @GetMapping("/me")
    public ResponseEntity<UserProfileResponse> getCurrentUser(@AuthenticationPrincipal User currentUser) {

        UserProfileResponse response = UserProfileResponse.builder()
                .id(currentUser.getId())
                .email(currentUser.getEmail())
                .fullName(currentUser.getFullName())
                .phone(currentUser.getPhone())
                .status(currentUser.getStatus().name())
                .emailVerified(currentUser.isEmailVerified())
                .roles(currentUser.getRoles().stream()
                        .map(Role::getName)
                        .collect(Collectors.toSet()))
                .createdAt(currentUser.getCreatedAt())
                .build();

        return ResponseEntity.ok(response);
    }
}
