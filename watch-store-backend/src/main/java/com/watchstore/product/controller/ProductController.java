package com.watchstore.product.controller;

import com.watchstore.common.response.ApiResponse;
import com.watchstore.media.dto.MediaUploadResponse;
import com.watchstore.media.enums.MediaPurpose;
import com.watchstore.media.service.CloudinaryMediaService;
import com.watchstore.product.dto.request.ProductCreateRequest;
import com.watchstore.product.dto.request.ProductFilterRequest;
import com.watchstore.product.dto.response.PageResponse;
import com.watchstore.product.dto.response.ProductDetailResponse;
import com.watchstore.product.dto.response.ProductResponse;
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
@RequestMapping("/api/v1/products")
@RequiredArgsConstructor
public class ProductController {

    private final ProductService productService;
    private final CloudinaryMediaService cloudinaryMediaService;

    @GetMapping("/{slug}")
    public ResponseEntity<ProductDetailResponse> getProductDetail(@PathVariable String slug) {
        return ResponseEntity.ok(productService.getCustomerProductDetail(slug));
    }

    // Danh sách sản phẩm
    @GetMapping
    public ResponseEntity<PageResponse<ProductResponse>> getProducts(
            @Valid @ModelAttribute ProductFilterRequest request) {
        return ResponseEntity.ok(productService.getCustomerProducts(request));
    }
}