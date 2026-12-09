package com.watchstore.product.dto.request;

import com.watchstore.product.enums.ProductStatus;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import lombok.*;
import lombok.experimental.FieldDefaults;

import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class ProductFilterRequest {
    @Min(0)
    Integer page = 0;

    @Min(1)
    @Max(100)
    Integer size = 15;
    String keyword;
    Long categoryId;
    Long brandId;
    Long collectionId;
    String movementType;
    Long productId;
    @DecimalMin("0.0")
    BigDecimal minPrice;

    @DecimalMin("0.0")
    BigDecimal maxPrice;
    Boolean discount;
    Boolean inStock;
    String sort = "default";
    ProductStatus status;
}