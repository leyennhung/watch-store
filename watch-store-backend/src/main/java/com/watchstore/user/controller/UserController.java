package com.watchstore.user.controller;

import com.watchstore.media.dto.MediaUploadResponse;
import com.watchstore.media.enums.MediaPurpose;
import com.watchstore.media.service.CloudinaryMediaService;
import com.watchstore.user.dto.request.ChangeUserPasswordRequest;
import com.watchstore.user.dto.request.UpdateUserProfileRequest;
import com.watchstore.user.dto.response.UserProfileResponse;
import com.watchstore.user.entity.User;
import com.watchstore.user.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/v1/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;
    private final CloudinaryMediaService cloudinaryMediaService;

    @GetMapping("/me")
    public ResponseEntity<UserProfileResponse> getCurrentUser(@AuthenticationPrincipal User currentUser) {

        return ResponseEntity.ok(userService.getProfile(currentUser.getId()));
    }

    @PatchMapping("/me")
    @PreAuthorize("hasAuthority('ROLE_CUSTOMER')")
    public ResponseEntity<UserProfileResponse> updateProfile(@AuthenticationPrincipal User currentUser,
                                                              @Valid @RequestBody UpdateUserProfileRequest request) {
        return ResponseEntity.ok(userService.updateProfile(currentUser.getId(), request));
    }

    @PutMapping("/me/password")
    @PreAuthorize("hasAuthority('ROLE_CUSTOMER')")
    public ResponseEntity<Void> changePassword(@AuthenticationPrincipal User currentUser,
                                               @Valid @RequestBody ChangeUserPasswordRequest request) {
        userService.changePassword(currentUser.getId(), request);
        return ResponseEntity.noContent().build();
    }

    @PostMapping(value = "/me/avatar/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAuthority('ROLE_CUSTOMER')")
    public ResponseEntity<MediaUploadResponse> uploadAvatar(@AuthenticationPrincipal User currentUser,
                                                           @RequestParam("file") MultipartFile file) {
        MediaUploadResponse response = cloudinaryMediaService.upload(file, MediaPurpose.USER);
        try {
            userService.updateAvatar(currentUser.getId(), response.getUrl());
        } catch (RuntimeException failure) {
            try {
                cloudinaryMediaService.delete(response.getPublicId());
            } catch (RuntimeException cleanupFailure) {
                failure.addSuppressed(cleanupFailure);
            }
            throw failure;
        }
        return ResponseEntity.ok(response);
    }
}
