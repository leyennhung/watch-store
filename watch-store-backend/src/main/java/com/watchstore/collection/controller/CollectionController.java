package com.watchstore.collection.controller;

import com.watchstore.collection.dto.request.CollectionRequest;
import com.watchstore.collection.dto.response.CollectionResponse;
import com.watchstore.collection.service.CollectionService;

import com.watchstore.media.dto.MediaUploadResponse;
import com.watchstore.media.enums.MediaPurpose;
import com.watchstore.media.service.CloudinaryMediaService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/v1/collections")
@RequiredArgsConstructor
public class CollectionController {
    private final CollectionService collectionService;
    private final CloudinaryMediaService cloudinaryMediaService;
    // 1. Danh sách collection ACTIVE - Customer
    @GetMapping("/active")
    public List<CollectionResponse> getActiveCollections() {
        return collectionService.getActiveCollections();
    }

    // 2. Tất cả collection - Admin
    @GetMapping
    public List<CollectionResponse> getAll() {
        return collectionService.getAll();
    }

    // 3. Chi tiết collection theo ID
    @GetMapping("/{id}")
    public CollectionResponse getById(@PathVariable Long id) {
        return collectionService.getById(id);
    }

    // 4. Thêm collection
    @PostMapping
    public ResponseEntity<CollectionResponse> create(@Valid @RequestBody CollectionRequest request) {
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(collectionService.create(request));
    }

    // 5. Sửa collection
    @PutMapping("/{id}")
    public CollectionResponse update(@PathVariable Long id, @Valid @RequestBody CollectionRequest request) {
        return collectionService.update(id, request);
    }

    // 6. Xóa mềm collection
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        collectionService.delete(id);
        return ResponseEntity.noContent().build();
    }

    //UPLOAD
    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN', 'PRODUCT_MANAGE')")
    public ResponseEntity<MediaUploadResponse> uploadProductImage(
            @RequestParam("file") MultipartFile file) {
        MediaUploadResponse response =
                cloudinaryMediaService.upload(
                        file,
                        MediaPurpose.COLLECTION
                );

        return ResponseEntity.ok(response);
    }
}