package com.watchstore.movement.controller;

import com.watchstore.media.dto.MediaUploadResponse;
import com.watchstore.media.enums.MediaPurpose;
import com.watchstore.media.service.CloudinaryMediaService;
import com.watchstore.movement.dto.request.MovementRequest;
import com.watchstore.movement.dto.response.MovementResponse;
import com.watchstore.movement.service.MovementService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/v1/mgmt/movements")
@RequiredArgsConstructor
public class AdminMovementController {
    private final MovementService movementService;

    // CREATE
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN', 'PRODUCT_MANAGE')")
    @PostMapping
    public ResponseEntity<MovementResponse> create(@Valid @RequestBody MovementRequest request) {
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(movementService.create(request));
    }

    // UPDATE
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN', 'PRODUCT_MANAGE')")
    @PutMapping("/{id}")
    public ResponseEntity<MovementResponse> update(@PathVariable Long id, @Valid @RequestBody MovementRequest request) {
        return ResponseEntity.ok(movementService.update(id, request));
    }

    //DELETE
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN', 'PRODUCT_MANAGE')")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        movementService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
