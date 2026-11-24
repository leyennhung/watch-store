package com.watchstore.inventory.controller;

import com.watchstore.inventory.dto.response.InventoryPageResponse;
import com.watchstore.inventory.dto.response.InventoryProductResponse;
import com.watchstore.inventory.dto.response.InventoryVariantResponse;
import com.watchstore.inventory.service.AdminInventoryService;

import lombok.RequiredArgsConstructor;

import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/mgmt/inventory")
@RequiredArgsConstructor
public class AdminInventoryController {

    private final AdminInventoryService inventoryService;

    // Danh sách sản phẩm trong kho
    @GetMapping("/products")
    public InventoryPageResponse<InventoryProductResponse> getProducts(
            @RequestParam(required = false) String keyword,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        Pageable pageable = PageRequest.of(
                page,
                size,
                Sort.by(
                        Sort.Order.desc("createdAt"),
                        Sort.Order.desc("id")
                )
        );

        return inventoryService.getProducts(keyword, pageable);
    }

    // Danh sách variant trong kho theo sản phẩm
    @GetMapping("/products/{productId}/variants")
    public InventoryPageResponse<InventoryVariantResponse> getVariants(
            @PathVariable Long productId,
            @RequestParam(required = false) String keyword,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        Pageable pageable = PageRequest.of(
                page,
                size,
                Sort.by(Sort.Direction.ASC, "id")
        );

        return inventoryService.getVariants(
                productId,
                keyword,
                pageable
        );
    }
}