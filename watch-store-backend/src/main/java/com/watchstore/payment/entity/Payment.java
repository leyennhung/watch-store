package com.watchstore.payment.entity;

import com.watchstore.order.entity.Order;
import com.watchstore.payment.enums.PaymentMethod;
import com.watchstore.payment.enums.PaymentStatus;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.UUID;

@Entity
@Table(name = "payments")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Payment {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @JdbcTypeCode(SqlTypes.CHAR)
    @Column(length = 36, nullable = false, updatable = false)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "order_id", nullable = false)
    private Order order;

    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(name = "payment_method", nullable = false, length = 20)
    private PaymentMethod paymentMethod;

    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(nullable = false, length = 30)
    @Builder.Default
    private PaymentStatus status = PaymentStatus.PENDING;

    @Column(nullable = false, precision = 15, scale = 2)
    private BigDecimal amount;

    @Column(name = "refunded_amount", nullable = false, precision = 15, scale = 2)
    @Builder.Default
    private BigDecimal refundedAmount = BigDecimal.ZERO;

    @JdbcTypeCode(SqlTypes.CHAR)
    @Column(nullable = false, length = 3)
    @Builder.Default
    private String currency = "VND";

    @Column(name = "transaction_ref", nullable = false, length = 100)
    private String transactionRef;

    @Column(name = "provider_transaction_no", length = 100)
    private String providerTransactionNo;

    @Column(name = "bank_code", length = 30)
    private String bankCode;

    @Column(name = "bank_transaction_no", length = 100)
    private String bankTransactionNo;

    @Column(name = "response_code", length = 20)
    private String responseCode;

    @Column(name = "transaction_status", length = 20)
    private String transactionStatus;

    @JdbcTypeCode(SqlTypes.LONGVARCHAR)
    @Column(name = "provider_response", columnDefinition = "LONGTEXT")
    private String providerResponse;

    @Column(name = "failure_reason", length = 500)
    private String failureReason;

    @Column(name = "confirmation_source", length = 20)
    private String confirmationSource;
    @Column(name = "query_response_code", length = 20)
    private String queryResponseCode;
    @Column(name = "query_response_message", length = 500)
    private String queryResponseMessage;
    @Column(name = "last_reconciled_at")
    private LocalDateTime lastReconciledAt;
    @Column(name = "vnp_create_date", length = 14)
    private String vnpCreateDate;

    @Column(name = "paid_at")
    private LocalDateTime paidAt;

    @Column(name = "expires_at")
    private LocalDateTime expiresAt;

    @Column(name = "refunded_at")
    private LocalDateTime refundedAt;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    private static final ZoneId ZONE_ID = ZoneId.of("Asia/Ho_Chi_Minh");
    private static final DateTimeFormatter VNPAY_DATE_FORMATTER =
            DateTimeFormatter.ofPattern("yyyyMMddHHmmss");
    @PrePersist
    protected void onCreate() {
        LocalDateTime now = LocalDateTime.now(ZONE_ID);

        createdAt = now;
        updatedAt = now;

        // Lưu ngày tạo giao dịch VNPay để sử dụng khi thanh toán và đối soát.
        if (paymentMethod == PaymentMethod.VNPAY &&
                (vnpCreateDate == null || vnpCreateDate.isBlank())) {
            vnpCreateDate = createdAt.format(VNPAY_DATE_FORMATTER);
        }
    }


    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now(ZONE_ID);
    }
}