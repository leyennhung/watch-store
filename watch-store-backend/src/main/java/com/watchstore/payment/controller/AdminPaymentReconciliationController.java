package com.watchstore.payment.controller;

import com.watchstore.order.service.OrderExpirationService;
import com.watchstore.payment.dto.response.PaymentRefundResponse;
import com.watchstore.payment.repository.PaymentRepository;
import com.watchstore.payment.integration.vnpay.VnpayQueryClient;
import com.watchstore.payment.service.PaymentRefundService;
import com.watchstore.payment.service.PaymentTransactionService;
import com.watchstore.payment.enums.PaymentMethod;
import com.watchstore.security.util.SecurityUtils;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/mgmt/payments")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class AdminPaymentReconciliationController {
    private final OrderExpirationService expiration;
    private final PaymentRepository payments;
    private final VnpayQueryClient client;
    private final PaymentTransactionService transactions;
    private final PaymentRefundService paymentRefundService;

    @PostMapping("/{transactionRef}/reconcile")
    public java.util.Map<String, String> reconcile(@PathVariable String transactionRef) {
        var payment = payments.findByTransactionRef(transactionRef)
                .filter(p -> p.getPaymentMethod() == PaymentMethod.VNPAY)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Payment not found"));
        var result = transactions.processQueryResult(transactionRef, client.queryTransaction(payment));
        return java.util.Map.of("resultCode", result.getRspCode(), "message", result.getMessage());
    }

    @PostMapping("/orders/{orderId}/expire")
    public boolean expire(@PathVariable UUID orderId) {
        return expiration.expire(orderId);
    }

    @PostMapping("/{transactionRef}/refund")
    public PaymentRefundResponse refund(@PathVariable String transactionRef) {
        UUID requestedBy = UUID.fromString(SecurityUtils.getCurrentUserId());
        return paymentRefundService.refund(transactionRef, requestedBy);
    }
}
