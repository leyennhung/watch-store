package com.watchstore.order.controller;

import com.watchstore.order.dto.request.CreateOrderRequest;
import com.watchstore.order.dto.response.CreateOrderResponse;
import com.watchstore.order.service.OrderService;
import com.watchstore.security.util.SecurityUtils;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/orders")
@RequiredArgsConstructor
@PreAuthorize("hasRole('CUSTOMER')")
public class OrderController {

    private final OrderService orderService;

    // Tạo đơn hàng từ báo giá Checkout.
    @PostMapping
    public CreateOrderResponse createOrder(
            @RequestHeader("Idempotency-Key") String idempotencyKey,
            @Valid @RequestBody CreateOrderRequest request,
            HttpServletRequest httpRequest) {

        UUID userId = UUID.fromString(SecurityUtils.getCurrentUserId());
        String ipAddress = httpRequest.getRemoteAddr();

        return orderService.createOrder(userId, idempotencyKey, request, ipAddress);
    }
}
