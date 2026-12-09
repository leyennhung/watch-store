package com.watchstore.inventory.controller;

import com.watchstore.inventory.dto.request.StockReceiptRequest;
import com.watchstore.inventory.dto.response.InventoryProductDetailResponse;
import com.watchstore.inventory.dto.response.InventoryProductResponse;
import com.watchstore.inventory.service.InventoryService;
import com.watchstore.inventory.service.StockReceiptService;
import com.watchstore.inventory.dto.response.StockReceiptResponse;
import com.watchstore.inventory.dto.response.StockReceiptSupplierOption;
import com.watchstore.user.entity.User;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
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

import java.util.List;

@RestController
@RequestMapping("/api/v1/inventory")
@RequiredArgsConstructor
public class InventoryController {
    private final InventoryService inventoryService;

    private final StockReceiptService stockReceiptService;

    @PostMapping("/receipts")
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN', 'INVENTORY_MANAGE')")
    public ResponseEntity<StockReceiptResponse> receiveStock(
            @Valid @RequestBody StockReceiptRequest request, @AuthenticationPrincipal User actor) {
        return ResponseEntity.status(HttpStatus.CREATED).body(stockReceiptService.receive(request, actor));
    }

    @GetMapping("/receipts")
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN', 'INVENTORY_MANAGE')")
    public ResponseEntity<PageResponse<StockReceiptResponse>> listReceipts(
            @PageableDefault(size = 15, sort = "id", direction = Sort.Direction.DESC) Pageable pageable) {
        return ResponseEntity.ok(stockReceiptService.list(pageable));
    }

    @GetMapping("/receipts/suppliers")
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN', 'INVENTORY_MANAGE')")
    public List<StockReceiptSupplierOption> getReceiptSuppliers() {
        return inventoryService.getReceiptSuppliers();
    }

    @GetMapping("/receipts/{id}")
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN', 'INVENTORY_MANAGE')")
    public ResponseEntity<StockReceiptResponse> getReceipt(@PathVariable Long id) {
        return ResponseEntity.ok(stockReceiptService.get(id));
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
