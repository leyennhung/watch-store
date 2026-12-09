package com.watchstore.inventory.dto.response;

import lombok.*;

import java.util.List;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class InventoryProductDetailResponse {
    private Long productId;
    private String productName;
    private Long totalStock;
    private Long totalReserved;
    private Long totalAvailable;
    private List<InventoryVariantResponse> variants;
}
