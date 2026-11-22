package com.watchstore.product.controller.product;

import com.watchstore.media.dto.MediaUploadResponse;
import com.watchstore.media.enums.MediaPurpose;
import com.watchstore.media.service.CloudinaryMediaService;
import com.watchstore.product.dto.request.ProductCreateRequest;
import com.watchstore.product.dto.request.ProductFilterRequest;
import com.watchstore.product.dto.request.ProductUpdateRequest;
import com.watchstore.product.dto.response.PageResponse;
import com.watchstore.product.dto.response.ProductDetailResponse;
import com.watchstore.product.dto.response.ProductResponse;
import com.watchstore.product.dto.response.ProductStatsResponse;
import com.watchstore.product.service.ProductService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/v1/mgmt/products")
@RequiredArgsConstructor
public class AdminProductController {
    private final ProductService productService;
    private final CloudinaryMediaService cloudinaryMediaService;

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN', 'PRODUCT_READ', 'PRODUCT_MANAGE')")
    public ResponseEntity<ProductDetailResponse> getProductDetailById(@PathVariable Long id) {
        return ResponseEntity.ok(productService.getProductDetailById(id));
    }
    //LIST
    @GetMapping
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN', 'PRODUCT_READ', 'PRODUCT_MANAGE')")
    public ResponseEntity<PageResponse<ProductResponse>> getProducts(
            @ModelAttribute ProductFilterRequest request) {
        return ResponseEntity.ok(productService.getManagementProducts(request));
    }

    //CREATE
    @PostMapping
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN', 'PRODUCT_MANAGE')")
    public ResponseEntity<ProductDetailResponse> createProduct(@Valid @RequestBody ProductCreateRequest request) {
        ProductDetailResponse response = productService.createProduct(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    // UPDATE
    @PutMapping("/{id}")
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN', 'PRODUCT_MANAGE')")
    public ResponseEntity<ProductDetailResponse> updateProduct(@PathVariable Long id, @Valid @RequestBody ProductUpdateRequest request) {
        return ResponseEntity.ok(productService.updateProduct(id, request));
    }

    //DELETE
    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN', 'PRODUCT_MANAGE')")
    public ResponseEntity<Void> deleteProduct(@PathVariable Long id) {
        productService.deleteProduct(id);
        return ResponseEntity.noContent().build();
    }

    // STATS
    @GetMapping("/stats")
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN', 'PRODUCT_READ', 'PRODUCT_MANAGE')")
    public ResponseEntity<ProductStatsResponse> getProductStats() {
        return ResponseEntity.ok(productService.getProductStats());
    }

    //UPLOAD
    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN', 'PRODUCT_MANAGE')")
    public ResponseEntity<MediaUploadResponse> uploadProductImage(
            @RequestParam("file") MultipartFile file) {
        MediaUploadResponse response =
                cloudinaryMediaService.upload(
                        file,
                        MediaPurpose.PRODUCT
                );

        return ResponseEntity.ok(response);
    }
}
