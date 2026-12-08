package com.watchstore.product.controller.product;

import com.watchstore.media.service.CloudinaryMediaService;
import com.watchstore.product.dto.request.ProductFilterRequest;
import com.watchstore.product.dto.request.ProductReviewFilterRequest;
import com.watchstore.product.dto.response.PageResponse;
import com.watchstore.product.dto.response.ProductDetailResponse;
import com.watchstore.product.dto.response.ProductResponse;
import com.watchstore.product.dto.response.ProductReviewPageResponse;
import com.watchstore.product.service.ProductReviewService;
import com.watchstore.product.service.ProductService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/products")
@RequiredArgsConstructor
public class ProductController {

    private final ProductService productService;
    private final CloudinaryMediaService cloudinaryMediaService;
    private final ProductReviewService productReviewService;

    @GetMapping("/{slug}/reviews")
    public ResponseEntity<ProductReviewPageResponse> getProductReviews(
            @PathVariable String slug, @Valid @ModelAttribute ProductReviewFilterRequest filter) {
        return ResponseEntity.ok(productReviewService.getProductReviews(slug, filter));
    }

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
