package com.watchstore.order.dto.response;

import com.watchstore.payment.enums.PaymentMethod;
import com.watchstore.payment.enums.PaymentStatus;
import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
public class OrderPaymentResponse {

    private UUID paymentId;
    private PaymentMethod paymentMethod;
    private PaymentStatus status;

    private BigDecimal amount;
    private BigDecimal refundedAmount;
    private String currency;

    private String transactionRef;
    private String providerTransactionNo;
    private String bankCode;

    private LocalDateTime paidAt;
    private LocalDateTime expiresAt;
    private LocalDateTime refundedAt;
    private LocalDateTime createdAt;
}