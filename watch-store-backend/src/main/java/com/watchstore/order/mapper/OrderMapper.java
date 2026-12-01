package com.watchstore.order.mapper;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.watchstore.cart.entity.CartItem;
import com.watchstore.cart.mapper.CartMapper;
import com.watchstore.cart.dto.response.CartItemResponse;
import com.watchstore.checkout.dto.internal.CheckoutQuoteItem;
import com.watchstore.order.dto.response.CreateOrderResponse;
import com.watchstore.order.entity.Order;
import com.watchstore.order.entity.OrderItem;
import com.watchstore.product.entity.ProductVariant;
import com.watchstore.product.entity.WarrantyPolicy;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class OrderMapper {

    private final CartMapper cartMapper;
    private final ObjectMapper objectMapper;

    // Tạo snapshot sản phẩm tại thời điểm đặt hàng.
    public OrderItem toOrderItem(
            CartItem cartItem,
            ProductVariant variant,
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

    // Chuyển đơn hàng sang response trả về khách hàng.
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

    private String toJson(Object value) {
        try {
            return objectMapper.writeValueAsString(value);
        } catch (JsonProcessingException e) {
            throw new IllegalStateException(
                    "Cannot serialize order item snapshot", e);
        }
    }
}
