package com.watchstore.shipping.entity;

import com.watchstore.order.entity.Order;
import com.watchstore.shipping.enums.ShipmentOperation;
import com.watchstore.shipping.enums.ShipmentStatus;
import com.watchstore.shipping.enums.ShippingProvider;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "shipments")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Shipment {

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
    @Column(nullable = false, length = 30)
    @Builder.Default
    private ShippingProvider provider = ShippingProvider.GHN;

    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(nullable = false, length = 30)
    @Builder.Default
    private ShipmentStatus status = ShipmentStatus.PENDING;

    @Column(name = "tracking_code", length = 100)
    private String trackingCode;

    @Column(name = "client_order_code", nullable = false, length = 100)
    private String clientOrderCode;

    @Column(name = "provider_status", length = 100)
    private String providerStatus;

    @Column(name = "service_id", nullable = false)
    private Integer serviceId;

    @Column(name = "service_type_id")
    private Integer serviceTypeId;

    @Column(name = "shipping_fee", nullable = false, precision = 15, scale = 2)
    @Builder.Default
    private BigDecimal shippingFee = BigDecimal.ZERO;

    @Column(name = "cod_amount", nullable = false, precision = 15, scale = 2)
    @Builder.Default
    private BigDecimal codAmount = BigDecimal.ZERO;

    @Column(name = "insurance_value", nullable = false, precision = 15, scale = 2)
    @Builder.Default
    private BigDecimal insuranceValue = BigDecimal.ZERO;

    @Column(nullable = false)
    private Integer weight;

    @Column(nullable = false)
    private Integer length;

    @Column(nullable = false)
    private Integer width;

    @Column(nullable = false)
    private Integer height;

    @Column(name = "expected_delivery_at")
    private LocalDateTime expectedDeliveryAt;

    @Column(name = "picked_up_at")
    private LocalDateTime pickedUpAt;

    @Column(name = "delivered_at")
    private LocalDateTime deliveredAt;

    @Column(name = "returned_at")
    private LocalDateTime returnedAt;

    @Column(name = "cancelled_at")
    private LocalDateTime cancelledAt;

    @JdbcTypeCode(SqlTypes.LONGVARCHAR)
    @Column(name = "provider_response", columnDefinition = "LONGTEXT")
    private String providerResponse;

    @Column(name = "failure_reason", length = 500)
    private String failureReason;

    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(name = "pending_operation", length = 20)
    private ShipmentOperation pendingOperation;

    @Column(name = "request_payload", columnDefinition = "LONGTEXT")
    private String requestPayload;

    @Column(name = "operation_started_at")
    private LocalDateTime operationStartedAt;

    @Column(name = "last_synced_at")
    private LocalDateTime lastSyncedAt;

    @JdbcTypeCode(SqlTypes.CHAR)
    @Column(name = "active_order_id", insertable = false, updatable = false)
    private String activeOrderId;

    @Column(name = "reconciliation_attempts", nullable = false)
    @Builder.Default
    private int reconciliationAttempts = 0;

    @Column(name = "last_reconciliation_at")
    private LocalDateTime lastReconciliationAt;

    @Column(name = "next_reconciliation_at")
    private LocalDateTime nextReconciliationAt;

    @Column(name = "last_reconciliation_error", length = 500)
    private String lastReconciliationError;

    @Column(name = "manual_review_required", nullable = false)
    @Builder.Default
    private boolean manualReviewRequired = false;

    @Column(name = "reconciliation_note", length = 500)
    private String reconciliationNote;

    @Column(name = "reconciliation_resolved_by", length = 100)
    private String reconciliationResolvedBy;

    @Column(name = "reconciliation_resolved_at")
    private LocalDateTime reconciliationResolvedAt;

    @Column(name = "consecutive_not_found", nullable = false)
    @Builder.Default
    private int consecutiveNotFound = 0;

    @Version
    @Column(name = "version", nullable = false)
    private Long version;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        LocalDateTime now = LocalDateTime.now();
        createdAt = now;
        updatedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}