package com.watchstore.order.dto.response;

import com.fasterxml.jackson.databind.JsonNode;
import com.watchstore.product.enums.WarrantyUnit;
import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.util.List;

@Data
@Builder
public class OrderItemResponse {

    private Long orderItemId;
    private Long variantId;
    private boolean canReview;
    private Long reviewId;

    private String productName;
    private String productSlug;
    private String sku;
    private String imageUrl;

    private JsonNode attributes;

    private BigDecimal originalPrice;
    private BigDecimal salePrice;
    private BigDecimal unitPrice;
    private Integer quantity;
    private BigDecimal subtotal;

    private Integer warrantyDuration;
    private WarrantyUnit warrantyUnit;
    private String warrantyDescription;

    @Builder.Default
    private List<OrderSerialResponse> serials = List.of();
}
