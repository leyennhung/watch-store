package com.watchstore.checkout.dto.internal;
//dữ liệu đã được kiểm tra từ giỏ hàng và địa chỉ.
import com.watchstore.cart.dto.response.CartItemResponse;
import lombok.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CheckoutContext {

    private UUID userId;
    private CheckoutAddress address;

    private List<CartItemResponse> items;
    private List<CheckoutQuoteItem> quoteItems;

    private int totalItems;
    private int totalQuantity;
    private BigDecimal subtotal;
}