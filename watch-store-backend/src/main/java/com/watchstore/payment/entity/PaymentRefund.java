package com.watchstore.payment.entity;

import com.watchstore.payment.enums.PaymentRefundStatus;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "payment_refunds")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class PaymentRefund {

    @Id
    @Column(name = "request_id", length = 32, nullable = false)
    private String requestId;

    @JdbcTypeCode(SqlTypes.CHAR)
    @Column(name = "payment_id", length = 36, nullable = false, unique = true)
    private UUID paymentId;

    @JdbcTypeCode(SqlTypes.CHAR)
    @Column(name = "requested_by", length = 36, nullable = false)
    private UUID requestedBy;

    @Column(nullable = false, precision = 15, scale = 2)
    private BigDecimal amount;

    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(nullable = false, length = 24)
    private PaymentRefundStatus status;

    @Column(name = "provider_response_code", length = 2)
    private String providerResponseCode;

    @Column(name = "provider_transaction_status", length = 2)
    private String providerTransactionStatus;

    @Column(name = "provider_refund_no", length = 15)
    private String providerRefundNo;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    public PaymentRefund(
            String requestId,
            UUID paymentId,
            UUID requestedBy,
            BigDecimal amount,
            LocalDateTime now
    ) {
        this.requestId = requestId;
        this.paymentId = paymentId;
        this.requestedBy = requestedBy;
        this.amount = amount;
        this.status = PaymentRefundStatus.SUBMITTING;
        this.createdAt = now;
        this.updatedAt = now;
    }

    public void recordResult(
            PaymentRefundStatus status,
            String responseCode,
            String transactionStatus,
            String refundNo,
            LocalDateTime now
    ) {
        this.status = status;
        this.providerResponseCode = responseCode;
        this.providerTransactionStatus = transactionStatus;
        this.providerRefundNo = refundNo;
        this.updatedAt = now;
    }
}