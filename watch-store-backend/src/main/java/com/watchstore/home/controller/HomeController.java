package com.watchstore.home.controller;

import com.watchstore.home.service.HomeService;
import com.watchstore.product.dto.response.ProductResponse;

import lombok.RequiredArgsConstructor;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/home")
@RequiredArgsConstructor
public class HomeController {
    private final HomeService homeService;
    /**
     * Sản phẩm mới nhất.
     * GET /api/home/latest-products
     * GET /api/home/latest-products?limit=8
     */
    @GetMapping("/new-products")
    public List<ProductResponse> getLatestProducts(@RequestParam(defaultValue = "12") Integer limit) {
        int safeLimit = Math.max(1, Math.min(limit, 50));
        return homeService.getNewProducts(safeLimit);
    }

    /**
     * Sản phẩm sale.
     * GET /api/home/sale-products
     */
    @GetMapping("/sale-products")
    public List<ProductResponse> getSaleProducts() {
        return homeService.getSaleProducts();
    }

    /**
     * Sản phẩm phổ biến.
     *
     * GET /api/home/popular-products
     * GET /api/home/popular-products?limit=8
     */
    @GetMapping("/popular-products")
    public List<ProductResponse> getPopularProducts(@RequestParam(defaultValue = "12") Integer limit) {
        return homeService.getPopularProducts(limit);
    }

    /**
     * GET /api/v1/home/configurator
     * Trả về 1 sản phẩm duy nhất dành riêng cho khối Configurator trên trang chủ
     */
    @GetMapping("/configurator")
    public ResponseEntity<ProductResponse> getConfiguratorProduct() {
        return ResponseEntity.ok(homeService.getConfiguratorProduct());
    }
}