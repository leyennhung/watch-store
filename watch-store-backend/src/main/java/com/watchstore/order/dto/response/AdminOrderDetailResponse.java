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
public class AdminOrderDetailResponse {
    private UUID orderId;
    private String orderCode;
    private OrderCustomerResponse customer;
    private OrderRecipientResponse recipient;
    private OrderStatus status;
    private PaymentMethod paymentMethod;
    private PaymentStatus paymentStatus;
    private BigDecimal subtotal;
    private BigDecimal discountAmount;
    private BigDecimal shippingFee;
    private BigDecimal totalAmount;
    private Integer totalQuantity;
    private Integer shippingServiceId;
    private String customerNote;
    private String cancellationReason;
    private List<OrderItemResponse> items;
    private List<OrderPaymentResponse> payments;
    private List<OrderShipmentResponse> shipments;
    private List<OrderStatusHistoryResponse> statusHistory;
    private LocalDateTime expiresAt;
    private LocalDateTime confirmedAt;
    private LocalDateTime shippedAt;
    private LocalDateTime deliveredAt;
    private LocalDateTime completedAt;
    private LocalDateTime cancelledAt;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}