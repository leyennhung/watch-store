package com.watchstore.inventory.controller;

import com.watchstore.inventory.dto.request.StockReceiptRequest;
import com.watchstore.inventory.dto.response.InventoryProductDetailResponse;
import com.watchstore.inventory.dto.response.InventoryProductResponse;
import com.watchstore.inventory.service.InventoryService;
import com.watchstore.product.dto.response.PageResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/inventory")
@RequiredArgsConstructor
public class InventoryController {
    private final InventoryService inventoryService;

    @PostMapping("/receipts")
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN', 'INVENTORY_MANAGE')")
    public ResponseEntity<Void> receiveStock(@Valid @RequestBody StockReceiptRequest request) {
        inventoryService.receiveStock(request);
        return ResponseEntity.status(HttpStatus.CREATED).build();
    }

    @GetMapping("/products")
    public ResponseEntity<PageResponse<InventoryProductResponse>> getInventoryProducts(
            @PageableDefault(size = 10, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable) {
        return ResponseEntity.ok(inventoryService.getInventoryProducts(pageable)
        );
    }

    @GetMapping("/products/{productId}/variants")
    public ResponseEntity<InventoryProductDetailResponse> getProductInventory(@PathVariable Long productId) {
        return ResponseEntity.ok(inventoryService.getProductInventory(productId));
    }
}
