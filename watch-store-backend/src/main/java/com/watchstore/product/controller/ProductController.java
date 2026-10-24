package com.watchstore.product.controller;

import com.watchstore.product.dto.response.ProductHomeResponse;
import com.watchstore.product.enums.Gender;
import com.watchstore.product.service.ProductService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/products")
@RequiredArgsConstructor
public class ProductController {

    private final ProductService productService;

    /**
     * GET /api/v1/products/new-arrivals?page=0&size=8
     */
    @GetMapping("/new-arrivals")
    public ResponseEntity<List<ProductHomeResponse>> getNewArrivals(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "8") int size) {
        return ResponseEntity.ok(productService.getNewArrivals(PageRequest.of(page, size)));
    }

    /**
     * GET /api/v1/products/hot-deals?page=0&size=8
     */
    @GetMapping("/hot-deals")
    public ResponseEntity<List<ProductHomeResponse>> getHotDeals(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "8") int size) {
        return ResponseEntity.ok(productService.getHotDeals(PageRequest.of(page, size)));
    }

    /**
     * GET /api/v1/products/popular?page=0&size=8
     */
    @GetMapping("/popular")
    public ResponseEntity<List<ProductHomeResponse>> getPopularProducts(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "8") int size) {
        return ResponseEntity.ok(productService.getPopularProducts(PageRequest.of(page, size)));
    }

    /**
     * GET /api/v1/products/by-gender?gender=MEN&page=0&size=8
     */
    @GetMapping("/by-gender")
    public ResponseEntity<List<ProductHomeResponse>> getProductsByGender(
            @RequestParam Gender gender,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "8") int size) {
        return ResponseEntity.ok(productService.getProductsByGender(gender, PageRequest.of(page, size)));
    }

    /**
     * GET /api/v1/products/configurator
     * Trả về 1 sản phẩm duy nhất dành riêng cho khối Configurator trên trang chủ
     */
    @GetMapping("/configurator")
    public ResponseEntity<ProductHomeResponse> getConfiguratorProduct() {
        return ResponseEntity.ok(productService.getConfiguratorProduct());
    }
}