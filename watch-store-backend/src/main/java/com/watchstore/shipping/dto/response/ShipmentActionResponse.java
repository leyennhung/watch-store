package com.watchstore.shipping.dto.response;

import com.watchstore.shipping.enums.ShipmentStatus;
import com.watchstore.shipping.enums.ShippingProvider;
import com.watchstore.shipping.enums.ShipmentOperation;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Getter
@Builder
public class ShipmentActionResponse {

    private UUID shipmentId;
    private UUID orderId;

    private ShippingProvider provider;
    private ShipmentStatus status;

    private String trackingCode;
    private String clientOrderCode;
    private String providerStatus;

    private Integer serviceId;
    private Integer serviceTypeId;

    private BigDecimal shippingFee;
    private BigDecimal codAmount;
    private BigDecimal insuranceValue;

    private Integer weight;
    private Integer length;
    private Integer width;
    private Integer height;

    private int consecutiveNotFound;
    private int reconciliationAttempts;
    private LocalDateTime lastReconciliationAt;
    private LocalDateTime nextReconciliationAt;
    private String lastReconciliationError;
    private boolean manualReviewRequired;
    private String reconciliationNote;
    private String reconciliationResolvedBy;
    private LocalDateTime reconciliationResolvedAt;
    private ShipmentOperation pendingOperation;
    private LocalDateTime operationStartedAt;
    private boolean reconciliationRequired;
    private String failureReason;

    private LocalDateTime expectedDeliveryAt;
    private LocalDateTime pickedUpAt;
    private LocalDateTime deliveredAt;
    private LocalDateTime returnedAt;
    private LocalDateTime cancelledAt;
    private LocalDateTime lastSyncedAt;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}