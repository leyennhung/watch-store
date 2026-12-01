package com.watchstore.payment.controller;

import com.watchstore.payment.dto.response.PaymentResponse;
import com.watchstore.payment.service.PaymentService;
import com.watchstore.security.util.SecurityUtils;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/orders/{orderId}/payments")
@RequiredArgsConstructor
public class PaymentController {

    private final PaymentService paymentService;

    // Lấy URL thanh toán VNPay.
    @PreAuthorize("hasRole('CUSTOMER')")
    @PostMapping("/vnpay")
    public PaymentResponse getPaymentUrl(@PathVariable UUID orderId, HttpServletRequest request) {
        UUID userId = UUID.fromString(SecurityUtils.getCurrentUserId());
        return paymentService.getPaymentUrl(userId, orderId, request.getRemoteAddr());
    }

    // Kiểm tra trạng thái thanh toán hiện tại.
    @GetMapping
    @PreAuthorize("hasRole('CUSTOMER')")
    public PaymentResponse getPaymentStatus(@PathVariable UUID orderId) {
        UUID userId = UUID.fromString(SecurityUtils.getCurrentUserId());
        return paymentService.getPaymentStatus(userId, orderId);
    }
}
