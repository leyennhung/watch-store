package com.watchstore.inventory.dto.response;

import com.watchstore.product.dto.response.VariantAttributeResponse;
import com.watchstore.product.enums.ProductStatus;
import lombok.*;

import java.math.BigDecimal;
import java.util.List;

@Getter
@Setter
@Builder
public class InventoryVariantResponse {

    private Long variantId;
    private String sku;
    private BigDecimal originalPrice;
    private BigDecimal salePrice;
    private Integer stockQuantity;
    private Integer reservedQuantity;
    private Integer availableQuantity;
    private ProductStatus status;
    private List<VariantAttributeResponse> attributes;
}