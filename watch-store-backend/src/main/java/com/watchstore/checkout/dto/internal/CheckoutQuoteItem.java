package com.watchstore.checkout.dto.internal;
//Lưu thông tin sản phẩm tại thời điểm báo giá.
import lombok.*;

import java.math.BigDecimal;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CheckoutQuoteItem {

    private Long cartItemId;
    private Long variantId;
    private Integer quantity;

    private BigDecimal originalPrice;
    private BigDecimal salePrice;
    private BigDecimal unitPrice;
    private BigDecimal subtotal;
}