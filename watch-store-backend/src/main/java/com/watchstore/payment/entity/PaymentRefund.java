package com.watchstore.payment.entity;

import com.watchstore.payment.enums.PaymentRefundStatus;
import jakarta.persistence.*;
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

    @JdbcTypeCode(SqlTypes.CHAR)
    @Column(name = "processed_by", length = 36)
    private UUID processedBy;

    @Column(nullable = false, precision = 15, scale = 2)
    private BigDecimal amount;

    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(nullable = false, length = 24)
    private PaymentRefundStatus status;

    @Column(length = 255)
    private String reason;

    @Column(name = "provider_response_code", length = 2)
    private String providerResponseCode;

    @Column(name = "provider_transaction_status", length = 2)
    private String providerTransactionStatus;

    @Column(name = "provider_refund_no", length = 15)
    private String providerRefundNo;

    @Column(name = "provider_message", length = 500)
    private String providerMessage;

    @Column(name = "submitted_at")
    private LocalDateTime submittedAt;

    @Column(name = "completed_at")
    private LocalDateTime completedAt;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    public PaymentRefund(String requestId, UUID paymentId, UUID requestedBy,
                         BigDecimal amount, String reason, LocalDateTime now) {
        if (amount == null || amount.signum() <= 0) {
            throw new IllegalArgumentException("Refund amount must be positive");
        }

        this.requestId = requestId;
        this.paymentId = paymentId;
        this.requestedBy = requestedBy;
        this.amount = amount;
        this.reason = reason;
        this.status = PaymentRefundStatus.PENDING;
        this.createdAt = now;
        this.updatedAt = now;
    }

    // Chỉ yêu cầu PENDING mới được phép gửi sang VNPay.
    public void markSubmitting(UUID actorId, LocalDateTime now) {
        if (status != PaymentRefundStatus.PENDING) {
            throw new IllegalStateException("Refund is not pending");
        }

        this.status = PaymentRefundStatus.SUBMITTING;
        this.processedBy = actorId;
        this.submittedAt = now;
        this.updatedAt = now;
    }

    // Ghi nhận kết quả từ VNPay hoặc kết quả đối soát đã xác minh.
    public void recordResult(PaymentRefundStatus nextStatus, String responseCode,
                             String transactionStatus, String refundNo,
                             String message, LocalDateTime now) {

        if (status != PaymentRefundStatus.SUBMITTING &&
                status != PaymentRefundStatus.PROCESSING &&
                status != PaymentRefundStatus.REQUIRES_REVIEW) {
            throw new IllegalStateException("Refund cannot be updated");
        }

        if (nextStatus == null || nextStatus == PaymentRefundStatus.PENDING ||
                nextStatus == PaymentRefundStatus.SUBMITTING) {
            throw new IllegalArgumentException("Invalid refund result");
        }

        this.status = nextStatus;

        if (responseCode != null) this.providerResponseCode = responseCode;
        if (transactionStatus != null) this.providerTransactionStatus = transactionStatus;
        if (refundNo != null) this.providerRefundNo = refundNo;

        this.providerMessage = message;
        this.updatedAt = now;

        if (nextStatus == PaymentRefundStatus.SUCCEEDED ||
                nextStatus == PaymentRefundStatus.REJECTED) {
            this.completedAt = now;
        }
    }
}