package com.watchstore.order.dto.response;

import com.watchstore.order.enums.OrderStatus;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class OrderStatusHistoryResponse {

    private Long id;
    private OrderStatus oldStatus;
    private OrderStatus newStatus;
    private LocalDateTime createdAt;
}