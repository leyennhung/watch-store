package com.watchstore.payment.controller;

import com.watchstore.payment.dto.response.PaymentRefundResponse;
import com.watchstore.payment.enums.PaymentRefundStatus;
import com.watchstore.payment.service.PaymentRefundQueryService;
import com.watchstore.payment.service.PaymentRefundService;
import com.watchstore.security.util.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/mgmt")
@RequiredArgsConstructor
public class AdminPaymentRefundController {

    private final PaymentRefundService refundService;
    private final PaymentRefundQueryService queryService;

    @GetMapping("/refunds")
    @PreAuthorize("hasRole('ADMIN') or (hasRole('STAFF') and hasAuthority('REFUND_READ'))")
    public Page<PaymentRefundResponse> getRefunds(
            @RequestParam(required = false) PaymentRefundStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {

        var pageable = PageRequest.of(
                Math.max(0, page),
                Math.min(100, Math.max(1, size)),
                Sort.by(Sort.Direction.DESC, "createdAt", "requestId")
        );

        return queryService.getRefunds(status, pageable);
    }

    @GetMapping("/refunds/{requestId}")
    @PreAuthorize("hasRole('ADMIN') or (hasRole('STAFF') and hasAuthority('REFUND_READ'))")
    public PaymentRefundResponse getRefund(@PathVariable String requestId) {
        return queryService.getRefund(requestId);
    }

    @PostMapping("/payments/{transactionRef}/refund")
    @PreAuthorize("hasRole('ADMIN') or (hasRole('STAFF') and hasAuthority('REFUND_PROCESS'))")
    public PaymentRefundResponse refund(@PathVariable String transactionRef) {

        String userId = SecurityUtils.getCurrentUserId();

        if (userId == null || userId.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED, "Authentication required");
        }

        return refundService.refund(transactionRef, UUID.fromString(userId));
    }
}