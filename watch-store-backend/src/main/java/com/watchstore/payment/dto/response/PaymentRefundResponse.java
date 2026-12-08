package com.watchstore.payment.dto.response;

import com.watchstore.payment.enums.PaymentRefundStatus;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Getter
@Builder
public class PaymentRefundResponse {

    private String requestId;
    private UUID paymentId;
    private String transactionRef;

    private BigDecimal amount;
    private PaymentRefundStatus status;
    private String reason;

    private UUID requestedBy;
    private UUID processedBy;

    private String providerResponseCode;
    private String providerTransactionStatus;
    private String providerRefundNo;
    private String providerMessage;

    private LocalDateTime createdAt;
    private LocalDateTime submittedAt;
    private LocalDateTime completedAt;
    private LocalDateTime updatedAt;
}