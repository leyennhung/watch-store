package com.watchstore.order.dto.response;

import com.watchstore.order.enums.OrderStatus;
import com.watchstore.payment.enums.PaymentMethod;
import com.watchstore.payment.enums.PaymentStatus;
import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
public class AdminOrderListResponse {

    private UUID orderId;
    private String orderCode;

    private OrderCustomerResponse customer;

    private String recipientName;
    private String recipientPhone;

    private OrderStatus status;
    private PaymentMethod paymentMethod;
    private PaymentStatus paymentStatus;

    private Integer totalQuantity;

    private BigDecimal subtotal;
    private BigDecimal discountAmount;
    private BigDecimal shippingFee;
    private BigDecimal totalAmount;

    private LocalDateTime expiresAt;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}