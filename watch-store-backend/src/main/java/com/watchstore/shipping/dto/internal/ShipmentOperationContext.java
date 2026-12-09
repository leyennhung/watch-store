package com.watchstore.shipping.dto.internal;

import com.watchstore.shipping.enums.ShipmentOperation;
import com.watchstore.shipping.enums.ShipmentStatus;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;
import java.util.UUID;

@Getter
@Builder
public class ShipmentOperationContext {

    private UUID orderId;
    private UUID shipmentId;

    private String trackingCode;
    private String clientOrderCode;

    private ShipmentStatus status;
    private ShipmentOperation pendingOperation;
    private Long version;
    private LocalDateTime operationStartedAt;
    private LocalDateTime updatedAt;
}