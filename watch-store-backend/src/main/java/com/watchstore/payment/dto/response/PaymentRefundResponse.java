package com.watchstore.payment.dto.response;

import com.watchstore.payment.enums.PaymentRefundStatus;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Builder
public class PaymentRefundResponse {

    private String requestId;
    private String transactionRef;
    private BigDecimal amount;
    private PaymentRefundStatus status;
    private String providerResponseCode;
    private String providerTransactionStatus;
    private String providerRefundNo;
    private LocalDateTime updatedAt;
}