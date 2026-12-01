package com.watchstore.order.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminOrderStatsResponse {

    private Long totalOrders;
    private Long pendingConfirmationOrders;
    private Long shippingOrders;
    private Long deliveredOrders;
    private Long paidOrders;
    private BigDecimal totalOrderAmount;
}