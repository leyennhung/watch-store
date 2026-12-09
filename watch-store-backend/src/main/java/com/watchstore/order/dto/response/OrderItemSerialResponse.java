package com.watchstore.order.dto.response;

import lombok.Builder;
import lombok.Data;

import java.util.List;
import java.util.UUID;

@Data
@Builder
public class OrderItemSerialResponse {

    private UUID orderId;
    private Long orderItemId;
    private Long variantId;

    private Integer quantity;
    private Integer assignedQuantity;
    private Integer remainingQuantity;

    private List<OrderSerialResponse> serials;
}