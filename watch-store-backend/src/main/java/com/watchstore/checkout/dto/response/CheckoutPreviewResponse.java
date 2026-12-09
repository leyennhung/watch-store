package com.watchstore.checkout.dto.response;

import com.watchstore.cart.dto.response.CartItemResponse;
import lombok.*;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CheckoutPreviewResponse {

    private List<CartItemResponse> items;

    private int totalItems;
    private int totalQuantity;

    private BigDecimal subtotal;
    private BigDecimal discountAmount;
    private BigDecimal shippingFee;
    private BigDecimal totalAmount;

    private boolean purchasable;
    private String quoteToken;
    private Instant expiresAt;
}
