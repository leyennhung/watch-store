package com.watchstore.brand.controller;

import com.watchstore.brand.dto.request.BrandRequest;
import com.watchstore.brand.dto.response.BrandResponse;
import com.watchstore.brand.service.BrandService;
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
@RequestMapping("/api/v1/mgmt/brands")
@RequiredArgsConstructor
public class AdminBrandController {
    private final BrandService brandService;
    private final CloudinaryMediaService cloudinaryMediaService;

    @GetMapping
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN', 'PRODUCT_MANAGE')")
    public ResponseEntity<List<BrandResponse>> getAll() {
        return ResponseEntity.ok(brandService.getAllBrands());
    }

    @GetMapping("/{slug}")
    public ResponseEntity<BrandResponse> getBrandBySlug(@PathVariable String slug) {
        return ResponseEntity.ok(brandService.getBrandBySlug(slug));
    }

    // Create
    @PostMapping
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN', 'PRODUCT_MANAGE')")
    public ResponseEntity<BrandResponse> create(@Valid @RequestBody BrandRequest request) {
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(brandService.create(request));
    }

    // Update
    @PutMapping("/{id}")
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN', 'PRODUCT_MANAGE')")
    public ResponseEntity<BrandResponse> update(@PathVariable Long id, @Valid @RequestBody BrandRequest request) {
        return ResponseEntity.ok(brandService.update(id, request));
    }

    // Delete
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN', 'PRODUCT_MANAGE')")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        brandService.delete(id);
        return ResponseEntity.noContent().build();
    }

    //UPLOAD
    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN', 'PRODUCT_MANAGE')")
    public ResponseEntity<MediaUploadResponse> uploadBrandImage(
            @RequestParam("file") MultipartFile file) {
        MediaUploadResponse response =
                cloudinaryMediaService.upload(
                        file,
                        MediaPurpose.BRAND
                );

        return ResponseEntity.ok(response);
    }
}
