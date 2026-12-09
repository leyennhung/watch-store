package com.watchstore.inventory.dto.response;

import com.watchstore.inventory.enums.InventoryStockStatus;
import com.watchstore.product.dto.response.VariantAttributeResponse;
import lombok.*;

import java.math.BigDecimal;
import java.util.List;

@Getter
@Setter
@Builder
public class InventoryVariantResponse {
    private Long variantId;
    private Long productId;
    private String sku;
    private String variantName;
    private String imageUrl;
    private List<VariantAttributeResponse> attributes;
    private BigDecimal originalPrice;
    private BigDecimal salePrice;
    private BigDecimal averageCost;
    private Integer stockQuantity;
    private String status;
    private Integer reservedQuantity;
    private Integer availableQuantity;
    private Integer minStock;
    private String location;
    private InventoryStockStatus stockStatus;
}