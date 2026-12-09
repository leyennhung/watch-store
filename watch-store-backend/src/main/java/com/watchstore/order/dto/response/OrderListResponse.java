package com.watchstore.order.dto.response;

import com.watchstore.order.enums.OrderStatus;
import com.watchstore.payment.enums.PaymentMethod;
import com.watchstore.payment.enums.PaymentStatus;
import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Data
@Builder
public class OrderListResponse {

    private UUID orderId;
    private String orderCode;

    private OrderStatus status;
    private PaymentMethod paymentMethod;
    private PaymentStatus paymentStatus;

    private BigDecimal subtotal;
    private BigDecimal discountAmount;
    private BigDecimal shippingFee;
    private BigDecimal totalAmount;

    private Integer totalQuantity;
    private List<OrderItemResponse> items;

    private LocalDateTime expiresAt;
    private LocalDateTime createdAt;
}