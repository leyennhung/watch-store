package com.watchstore.order.dto.response;

import com.watchstore.order.enums.OrderStatus;
import com.watchstore.payment.enums.PaymentStatus;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
public class OrderActionResponse {

    private UUID orderId;
    private String orderCode;
    private OrderStatus status;
    private PaymentStatus paymentStatus;
    private LocalDateTime confirmedAt;
    private LocalDateTime cancelledAt;
    private String cancellationReason;
    private LocalDateTime deliveredAt;
    private LocalDateTime completedAt;
    private LocalDateTime updatedAt;
}