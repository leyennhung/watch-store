package com.watchstore.product.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProductStatsResponse {
    private Long total;
    private Long active;
    private Long inactive;
    private Long draft;
    private Long outOfStock;

}
