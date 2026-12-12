package com.watchstore.user.dto.response;

import com.watchstore.order.dto.response.OrderListResponse;
import com.watchstore.order.dto.response.PageResponse;
import lombok.Value;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Value
public class CustomerOrderHistoryResponse {
    PageResponse<OrderListResponse> orders;
    Summary summary;

    @Value
    public static class Summary {
        long totalOrders;
        long completedOrders;
        BigDecimal netSpent;
        BigDecimal averageOrderValue;
        LocalDateTime latestOrderAt;
    }
}
