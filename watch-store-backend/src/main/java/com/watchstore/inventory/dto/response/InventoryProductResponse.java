package com.watchstore.inventory.dto.response;

import com.watchstore.category.dto.response.CategoryResponse;
import com.watchstore.inventory.enums.InventoryStockStatus;
import lombok.*;

import java.math.BigDecimal;
import java.util.List;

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
    private List<CategoryResponse> categories;
    private String collectionName;
    private String movementName;
    private String imageUrl;
    private BigDecimal minOriginalPrice;
    private BigDecimal minSalePrice;
    private String status;
    private Long totalVariants; //tổng số variant của sản phẩm.
    private Long totalStock; //tổng số lượng tồn kho.
    private Long totalReserved; //tổng số lượng đã được giữ cho đơn hàng.
    private Long totalAvailable; //số lượng còn có thể bán
    private Long lowStockVariants;
    private Long outOfStockVariants;
    private InventoryStockStatus stockStatus;
}
