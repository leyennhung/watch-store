package com.watchstore.shipping.dto.internal;

import com.watchstore.shipping.ghn.dto.request.GhnCreateOrderRequest;
import lombok.Builder;
import lombok.Getter;

import java.util.UUID;

@Getter
@Builder
public class ShipmentCreateContext {

    private UUID orderId;
    private UUID shipmentId;
    private GhnCreateOrderRequest request;
}