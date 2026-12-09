package com.watchstore.checkout.dto.internal;
// dữ liệu báo giá được lưu vào Redis.
import com.watchstore.payment.enums.PaymentMethod;
import lombok.*;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CheckoutQuote {
    private UUID userId;
    private CheckoutAddress address;

    private Integer shippingServiceId;
    private PaymentMethod paymentMethod;

    private List<CheckoutQuoteItem> items;

    private BigDecimal subtotal;
    private BigDecimal discountAmount;
    private BigDecimal shippingFee;
    private BigDecimal totalAmount;

    private Instant createdAt;
    private Instant expiresAt;
}
