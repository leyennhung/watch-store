package com.watchstore.payment.dto.response;

import com.watchstore.payment.enums.PaymentMethod;
import com.watchstore.payment.enums.PaymentStatus;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Getter
@Builder
public class PaymentResponse {

    private UUID paymentId;
    private UUID orderId;

    private PaymentMethod paymentMethod;
    private PaymentStatus status;

    private String transactionRef;
    private BigDecimal amount;
    private String currency;

    private String paymentUrl;
    private LocalDateTime expiresAt;
    private LocalDateTime paidAt;
}