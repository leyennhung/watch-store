package com.watchstore.order.mapper;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.watchstore.cart.entity.CartItem;
import com.watchstore.cart.mapper.CartMapper;
import com.watchstore.cart.dto.response.CartItemResponse;
import com.watchstore.checkout.dto.internal.CheckoutQuoteItem;
import com.watchstore.order.dto.response.*;
import com.watchstore.order.entity.Order;
import com.watchstore.order.entity.OrderItem;
import com.watchstore.order.entity.OrderStatusHistory;
import com.watchstore.payment.entity.Payment;
import com.watchstore.product.entity.ProductVariant;
import com.watchstore.product.entity.WarrantyPolicy;
import com.watchstore.shipping.entity.Shipment;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.util.List;

@Slf4j
@Component
@RequiredArgsConstructor
public class OrderMapper {

    private final CartMapper cartMapper;
    private final ObjectMapper objectMapper;

    // Tạo snapshot sản phẩm tại thời điểm đặt hàng.
    public OrderItem toOrderItem(CartItem cartItem, ProductVariant variant,
                                 CheckoutQuoteItem quoteItem) {

        CartItemResponse item = cartMapper.toItemResponse(cartItem);

        OrderItem orderItem = OrderItem.builder()
                .variant(variant)
                .productName(item.getProductName())
                .productSlug(item.getProductSlug())
                .sku(item.getSku())
                .imageUrl(item.getImageUrl())
                .attributesSnapshot(toJson(item.getAttributes()))
                .originalPrice(quoteItem.getOriginalPrice())
                .salePrice(quoteItem.getSalePrice())
                .unitPrice(quoteItem.getUnitPrice())
                .quantity(quoteItem.getQuantity())
                .subtotal(quoteItem.getSubtotal())
                .build();

        // Lưu chính sách bảo hành tại thời điểm mua.
        WarrantyPolicy warranty = variant.getProduct().getWarrantyPolicy();

        if (warranty != null) {
            orderItem.setWarrantyDuration(warranty.getDuration());
            orderItem.setWarrantyUnit(warranty.getUnit());
            orderItem.setWarrantyDescription(warranty.getDescription());
        }

        return orderItem;
    }

    // Response sau khi tạo đơn hàng thành công.
    public CreateOrderResponse toCreateResponse(Order order) {
        return CreateOrderResponse.builder()
                .orderId(order.getId())
                .orderCode(order.getOrderCode())
                .status(order.getStatus())
                .paymentMethod(order.getPaymentMethod())
                .paymentStatus(order.getPaymentStatus())
                .subtotal(order.getSubtotal())
                .discountAmount(order.getDiscountAmount())
                .shippingFee(order.getShippingFee())
                .totalAmount(order.getTotalAmount())
                .paymentUrl(null)
                .expiresAt(order.getExpiresAt())
                .build();
    }

    // Chuyển snapshot sản phẩm sang response.
    public OrderItemResponse toItemResponse(OrderItem item) {
        return OrderItemResponse.builder()
                .orderItemId(item.getId())
                .variantId(item.getVariant().getId())
                .productName(item.getProductName())
                .productSlug(item.getProductSlug())
                .sku(item.getSku())
                .imageUrl(item.getImageUrl())
                .attributes(parseAttributes(item))
                .originalPrice(item.getOriginalPrice())
                .salePrice(item.getSalePrice())
                .unitPrice(item.getUnitPrice())
                .quantity(item.getQuantity())
                .subtotal(item.getSubtotal())
                .warrantyDuration(item.getWarrantyDuration())
                .warrantyUnit(item.getWarrantyUnit())
                .warrantyDescription(item.getWarrantyDescription())
                .build();
    }

    // Chuyển đơn hàng sang response danh sách.
    public OrderListResponse toListResponse(Order order, List<OrderItem> items) {
        return OrderListResponse.builder()
                .orderId(order.getId())
                .orderCode(order.getOrderCode())
                .status(order.getStatus())
                .paymentMethod(order.getPaymentMethod())
                .paymentStatus(order.getPaymentStatus())
                .subtotal(order.getSubtotal())
                .discountAmount(order.getDiscountAmount())
                .shippingFee(order.getShippingFee())
                .totalAmount(order.getTotalAmount())
                .totalQuantity(getTotalQuantity(items))
                .items(items.stream().map(this::toItemResponse).toList())
                .expiresAt(order.getExpiresAt())
                .createdAt(order.getCreatedAt())
                .build();
    }

    // Chuyển thông tin người nhận từ snapshot đơn hàng.
    public OrderRecipientResponse toRecipientResponse(Order order) {
        String fullAddress = String.join(", ",
                order.getAddressDetail(),
                order.getWardName(),
                order.getDistrictName(),
                order.getProvinceName());

        return OrderRecipientResponse.builder()
                .fullName(order.getRecipientName())
                .phone(order.getRecipientPhone())
                .email(order.getRecipientEmail())
                .provinceId(order.getProvinceId())
                .districtId(order.getDistrictId())
                .wardCode(order.getWardCode())
                .provinceName(order.getProvinceName())
                .districtName(order.getDistrictName())
                .wardName(order.getWardName())
                .addressDetail(order.getAddressDetail())
                .fullAddress(fullAddress)
                .build();
    }

    // Chuyển thông tin giao dịch thanh toán.
    public OrderPaymentResponse toPaymentResponse(Payment payment) {
        return OrderPaymentResponse.builder()
                .paymentId(payment.getId())
                .paymentMethod(payment.getPaymentMethod())
                .status(payment.getStatus())
                .amount(payment.getAmount())
                .refundedAmount(payment.getRefundedAmount())
                .currency(payment.getCurrency())
                .transactionRef(payment.getTransactionRef())
                .providerTransactionNo(payment.getProviderTransactionNo())
                .bankCode(payment.getBankCode())
                .paidAt(payment.getPaidAt())
                .expiresAt(payment.getExpiresAt())
                .refundedAt(payment.getRefundedAt())
                .createdAt(payment.getCreatedAt())
                .build();
    }

    // Chuyển thông tin vận đơn.
    public OrderShipmentResponse toShipmentResponse(Shipment shipment) {
        return OrderShipmentResponse.builder()
                .shipmentId(shipment.getId())
                .provider(shipment.getProvider())
                .status(shipment.getStatus())
                .trackingCode(shipment.getTrackingCode())
                .expectedDeliveryAt(shipment.getExpectedDeliveryAt())
                .pickedUpAt(shipment.getPickedUpAt())
                .deliveredAt(shipment.getDeliveredAt())
                .returnedAt(shipment.getReturnedAt())
                .cancelledAt(shipment.getCancelledAt())
                .build();
    }

    // Chuyển lịch sử trạng thái dành cho khách hàng.
    public OrderStatusHistoryResponse toHistoryResponse(OrderStatusHistory history) {
        return OrderStatusHistoryResponse.builder()
                .id(history.getId())
                .oldStatus(history.getOldStatus())
                .newStatus(history.getNewStatus())
                .createdAt(history.getCreatedAt())
                .build();
    }

    // Tổng hợp đầy đủ thông tin chi tiết đơn hàng.
    public OrderDetailResponse toDetailResponse(
            Order order, List<OrderItem> items,
            List<Payment> payments, List<Shipment> shipments,
            List<OrderStatusHistory> histories) {

        return OrderDetailResponse.builder()
                .orderId(order.getId())
                .orderCode(order.getOrderCode())
                .status(order.getStatus())
                .paymentMethod(order.getPaymentMethod())
                .paymentStatus(order.getPaymentStatus())
                .recipient(toRecipientResponse(order))
                .subtotal(order.getSubtotal())
                .discountAmount(order.getDiscountAmount())
                .shippingFee(order.getShippingFee())
                .totalAmount(order.getTotalAmount())
                .totalQuantity(getTotalQuantity(items))
                .items(items.stream().map(this::toItemResponse).toList())
                .shippingServiceId(order.getShippingServiceId())
                .customerNote(order.getCustomerNote())
                .cancellationReason(order.getCancellationReason())
                .payments(payments.stream().map(this::toPaymentResponse).toList())
                .shipments(shipments.stream().map(this::toShipmentResponse).toList())
                .statusHistory(histories.stream().map(this::toHistoryResponse).toList())
                .expiresAt(order.getExpiresAt())
                .confirmedAt(order.getConfirmedAt())
                .shippedAt(order.getShippedAt())
                .deliveredAt(order.getDeliveredAt())
                .completedAt(order.getCompletedAt())
                .cancelledAt(order.getCancelledAt())
                .createdAt(order.getCreatedAt())
                .updatedAt(order.getUpdatedAt())
                .build();
    }

    // Tính tổng số lượng sản phẩm trong đơn.
    private int getTotalQuantity(List<OrderItem> items) {
        return items.stream().mapToInt(OrderItem::getQuantity).sum();
    }

    // Chuyển JSON snapshot thành dữ liệu JSON trả về frontend.
    private JsonNode parseAttributes(OrderItem item) {
        String snapshot = item.getAttributesSnapshot();

        if (snapshot == null || snapshot.isBlank()) {
            return objectMapper.createArrayNode();
        }

        try {
            JsonNode attributes = objectMapper.readTree(snapshot);
            return attributes != null && attributes.isArray()
                    ? attributes : objectMapper.createArrayNode();
        } catch (JsonProcessingException e) {
            log.warn("Invalid attributes snapshot for order item {}", item.getId());
            return objectMapper.createArrayNode();
        }
    }

    // Chuyển dữ liệu thành JSON để lưu snapshot.
    private String toJson(Object value) {
        try {
            return objectMapper.writeValueAsString(value);
        } catch (JsonProcessingException e) {
            throw new IllegalStateException("Cannot serialize order item snapshot", e);
        }
    }
}