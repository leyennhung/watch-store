package com.watchstore.order.controller;

import com.watchstore.order.dto.request.OrderSerialAssignRequest;
import com.watchstore.order.dto.request.OrderSerialFilterRequest;
import com.watchstore.order.dto.response.OrderItemSerialResponse;
import com.watchstore.order.dto.response.OrderSerialResponse;
import com.watchstore.order.service.OrderSerialService;
import com.watchstore.product.dto.response.PageResponse;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Size;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@Validated
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/mgmt/orders/{orderId}/items/{itemId}")
public class AdminOrderSerialController {

    private final OrderSerialService orderSerialService;

    // Danh sách serial khả dụng theo variant của dòng hàng.
    @GetMapping("/available-serials")
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN', 'ORDER_MANAGE')")
    public PageResponse<OrderSerialResponse> getAvailableSerials(
            @PathVariable UUID orderId, @PathVariable Long itemId,
            @Valid @ModelAttribute OrderSerialFilterRequest filter) {
        return orderSerialService.getAvailableSerials(orderId, itemId, filter);
    }

    // Danh sách serial đã được phân bổ.
    @GetMapping("/serials")
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN', 'ORDER_MANAGE')")
    public OrderItemSerialResponse getAssignedSerials(
            @PathVariable UUID orderId, @PathVariable Long itemId) {
        return orderSerialService.getAssignedSerials(orderId, itemId);
    }

    // Gán một hoặc nhiều serial.
    @PostMapping("/serials")
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN', 'ORDER_MANAGE')")
    public OrderItemSerialResponse assignSerials(
            @PathVariable UUID orderId, @PathVariable Long itemId,
            @Valid @RequestBody OrderSerialAssignRequest request) {
        return orderSerialService.assignSerials(orderId, itemId, request);
    }

    // Thu hồi một serial đã phân bổ.
    @DeleteMapping("/serials/{serialId}")
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN', 'ORDER_MANAGE')")
    public OrderItemSerialResponse releaseSerial(
            @PathVariable UUID orderId, @PathVariable Long itemId,
            @PathVariable Long serialId,
            @RequestParam(defaultValue = "Thay đổi serial phân bổ")
            @Size(max = 255) String reason) {
        return orderSerialService.releaseSerial(orderId, itemId, serialId, reason);
    }
}