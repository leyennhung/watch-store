package com.watchstore.order.dto.response;

import com.watchstore.shipping.enums.ShipmentStatus;
import com.watchstore.shipping.enums.ShippingProvider;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
public class OrderShipmentResponse {

    private UUID shipmentId;
    private ShippingProvider provider;
    private ShipmentStatus status;

    private String trackingCode;

    private LocalDateTime expectedDeliveryAt;
    private LocalDateTime pickedUpAt;
    private LocalDateTime deliveredAt;
    private LocalDateTime returnedAt;
    private LocalDateTime cancelledAt;
}