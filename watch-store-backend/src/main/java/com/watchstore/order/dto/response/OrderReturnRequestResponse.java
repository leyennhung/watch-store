package com.watchstore.order.dto.response;

import com.watchstore.order.enums.OrderReturnRequestStatus;
import com.watchstore.shipping.enums.ShipmentStatus;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;
import java.util.UUID;

@Getter
@Builder
public class OrderReturnRequestResponse {

    private UUID orderId;
    private OrderReturnRequestStatus status;
    private String reason;
    private String reviewNote;
    private LocalDateTime createdAt;
    private LocalDateTime reviewedAt;
    private LocalDateTime receivedAt;
    private String pickupAddress;
    private String returnTrackingCode;
    private ShipmentStatus returnShippingStatus;
}
