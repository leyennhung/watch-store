package com.watchstore.cart.dto.response;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.util.List;

@Getter
@Builder
public class CartItemResponse {

    private Long id;

    private Long productId;
    private Long variantId;

    private String productName;
    private String productSlug;
    private String sku;
    private String imageUrl;

    private List<AttributeResponse> attributes;

    private BigDecimal originalPrice;
    private BigDecimal salePrice;
    private BigDecimal unitPrice;

    private Integer quantity;
    private Integer availableQuantity;

    private BigDecimal subtotal;

    private Boolean purchasable;
    private String unavailableReason;

    @Getter
    @Builder
    public static class AttributeResponse {

        private Long attributeId;
        private String attributeName;

        private Long attributeValueId;
        private String value;
        private String colorCode;
    }
}