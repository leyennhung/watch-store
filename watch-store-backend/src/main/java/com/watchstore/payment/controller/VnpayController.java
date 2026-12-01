package com.watchstore.payment.controller;

import com.watchstore.payment.config.VnpayProperties;
import com.watchstore.payment.dto.response.VnpayIpnResponse;
import com.watchstore.payment.integration.vnpay.VnpayPaymentProvider;
import com.watchstore.payment.repository.PaymentRepository;
import com.watchstore.payment.service.PaymentReconciliationService;
import com.watchstore.payment.service.PaymentTransactionService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.env.Environment;
import org.springframework.core.env.Profiles;
import org.springframework.http.ResponseEntity;
import org.springframework.util.MultiValueMap;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.util.UriComponentsBuilder;

import java.net.URI;
import java.util.Map;
import java.util.UUID;

@Slf4j
@RestController
@RequestMapping("/api/v1/payments/vnpay")
@RequiredArgsConstructor
public class VnpayController {

    private final PaymentTransactionService paymentTransactionService;
    private final PaymentReconciliationService reconciliationService;
    private final VnpayPaymentProvider vnpayProvider;
    private final VnpayProperties properties;
    private final PaymentRepository paymentRepository;
    private final Environment environment;

    // 1. VNPay gọi trực tiếp để thông báo kết quả thanh toán.
    @GetMapping("/ipn")
    public VnpayIpnResponse ipn(
            @RequestParam MultiValueMap<String, String> rawParams
    ) {

        // Từ chối request chứa tham số bị lặp.
        if (hasDuplicateParams(rawParams)) {
            return new VnpayIpnResponse("97", "Invalid parameters");
        }

        Map<String, String> params = rawParams.toSingleValueMap();

        log.info("[VNPAY IPN] ref={}, responseCode={}, status={}",
                params.get("vnp_TxnRef"),
                params.get("vnp_ResponseCode"),
                params.get("vnp_TransactionStatus"));

        try {
            return paymentTransactionService.processIpn(params);

        } catch (RuntimeException e) {

            log.error("VNPay IPN processing failed. ref={}",
                    params.get("vnp_TxnRef"), e);

            return new VnpayIpnResponse("99", "Unknown error");
        }
    }

    // 2. Khách hàng quay lại website sau khi thanh toán.
    @GetMapping("/return")
    public ResponseEntity<Void> paymentReturn(
            @RequestParam MultiValueMap<String, String> rawParams
    ) {

        Map<String, String> params = rawParams.toSingleValueMap();

        UUID orderId = null;
        String transactionRef = params.get("vnp_TxnRef");

        try {

            // 2.1. Xác minh callback và từ chối tham số trùng lặp.
            boolean valid = !hasDuplicateParams(rawParams)
                    && vnpayProvider.verifyCallback(params);

            log.info("[VNPAY RETURN] ref={}, valid={}, responseCode={}, status={}",
                    transactionRef,
                    valid,
                    params.get("vnp_ResponseCode"),
                    params.get("vnp_TransactionStatus"));

            // 2.2. Xác định Order từ mã giao dịch đã xác thực.
            if (valid && transactionRef != null && !transactionRef.isBlank()) {

                orderId = paymentRepository
                        .findOrderIdByTransactionRef(transactionRef)
                        .orElse(null);

                // 2.3. Xử lý kết quả thanh toán.
                if (orderId != null) {

                    if (isReturnProcessingEnabled()) {

                        // Development: xử lý trực tiếp callback đã xác minh.
                        VnpayIpnResponse result =
                                paymentTransactionService.processReturn(params);

                        log.info("[VNPAY RETURN RESULT] ref={}, code={}, message={}",
                                transactionRef,
                                result.getRspCode(),
                                result.getMessage());

                    } else {

                        // Môi trường khác: giữ cơ chế đối soát QueryDR.
                        reconciliationService.reconcile(transactionRef);
                    }
                }
            }

        } catch (RuntimeException e) {

            log.error("VNPay return processing failed. ref={}",
                    transactionRef, e);
        }

        // 2.4. Chuyển hướng về Frontend.
        // Frontend lấy trạng thái thực tế từ API, không tin kết quả trên URL.
        UriComponentsBuilder builder = UriComponentsBuilder
                .fromUriString(properties.getFrontendResultUrl());

        if (orderId != null) {

            builder.queryParam("orderId", orderId);
            builder.queryParam("result", "VERIFYING");

        } else {

            builder.queryParam("result", "INVALID");
        }

        URI redirectUri = builder.build().encode().toUri();

        return ResponseEntity.status(302)
                .location(redirectUri)
                .build();
    }

    // Chỉ cho phép xử lý Return trực tiếp trong development.
    private boolean isReturnProcessingEnabled() {

        return properties.isProcessReturnEnabled()
                && environment.acceptsProfiles(
                Profiles.of("dev & !prod & !production"));
    }

    // Từ chối request có tham số bị lặp.
    private boolean hasDuplicateParams(
            MultiValueMap<String, String> params
    ) {

        return params.values().stream()
                .anyMatch(values -> values.size() != 1);
    }
}