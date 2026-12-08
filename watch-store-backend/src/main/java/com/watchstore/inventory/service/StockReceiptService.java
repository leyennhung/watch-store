package com.watchstore.inventory.service;

import com.watchstore.inventory.dto.request.StockReceiptRequest;
import com.watchstore.inventory.dto.response.StockReceiptResponse;
import com.watchstore.inventory.entity.StockReceipt;
import com.watchstore.inventory.entity.StockReceiptSerial;
import com.watchstore.inventory.repository.StockReceiptRepository;
import com.watchstore.product.dto.response.PageResponse;
import com.watchstore.user.entity.User;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class StockReceiptService {
    private final InventoryService inventoryService;
    private final StockReceiptRepository repository;

    @Transactional
    public StockReceiptResponse receive(StockReceiptRequest request, User actor) {
        return toResponse(inventoryService.receiveStock(request, actor), true);
    }

    @Transactional(readOnly = true)
    public PageResponse<StockReceiptResponse> list(Pageable pageable) {
        var receipts = repository.findAll(pageable);
        return PageResponse.<StockReceiptResponse>builder()
                .data(receipts.map(receipt -> toResponse(receipt, false)).getContent())
                .page(receipts.getNumber())
                .size(receipts.getSize())
                .totalElements(receipts.getTotalElements())
                .build();
    }

    @Transactional(readOnly = true)
    public StockReceiptResponse get(Long id) {
        return toResponse(repository.findById(id).orElseThrow(
                () -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Stock receipt not found")), true);
    }

    private StockReceiptResponse toResponse(StockReceipt receipt, boolean includeSerials) {
        return StockReceiptResponse.builder()
                .id(receipt.getId())
                .receiptCode(receipt.getReceiptCode())
                .supplierName(receipt.getSupplierName())
                .reference(receipt.getReference())
                .note(receipt.getNote())
                .operatorName(receipt.getOperatorName())
                .status(receipt.getStatus())
                .completedAt(receipt.getCompletedAt())
                .lines(receipt.getLines().stream().map(line -> StockReceiptResponse.Line.builder()
                        .variantId(line.getVariant().getId())
                        .productName(line.getProductName())
                        .sku(line.getSku())
                        .quantity(line.getQuantity())
                        .unitCost(line.getUnitCost())
                        .serialNumbers(includeSerials ? line.getSerials().stream()
                                .map(StockReceiptSerial::getSerialNumber).toList() : null)
                        .build()).toList())
                .build();
    }
}
