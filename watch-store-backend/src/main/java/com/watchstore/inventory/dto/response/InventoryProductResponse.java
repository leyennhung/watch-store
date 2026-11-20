package com.watchstore.inventory.dto.response;

import lombok.*;

import java.math.BigDecimal;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class InventoryProductResponse {

    private Long id;
    private String name;
    private String slug;
    private String brandName;
    private String brandSlug;
    private String categoryName;
    private String categorySlug;
    private String imageUrl;
    private BigDecimal minOriginalPrice;
    private BigDecimal minSalePrice;
    private String status;
    private Long totalVariants; //tổng số variant của sản phẩm.
    private Long totalStock; //tổng số lượng tồn kho.
    private Long totalReserved; //tổng số lượng đã được giữ cho đơn hàng.
    private Long totalAvailable; //số lượng còn có thể bán
}
