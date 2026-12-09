package com.watchstore.payment.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Builder
@AllArgsConstructor
public class RefundSubmission {

    private final String requestId;
    private final String transactionRef;
    private final String originalTransactionNo;
    private final String originalTransactionDate;
    private final BigDecimal amount;
    private final LocalDateTime submittedAt;
    private final boolean shouldSubmit;
    private final PaymentRefundResponse response;
}