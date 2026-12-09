package com.watchstore.product.dto.request;

import com.watchstore.product.enums.ProductStatus;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import lombok.*;

import java.math.BigDecimal;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProductVariantRequest {

    @NotBlank
    private String sku;

    @NotBlank
    private String combinationKey;

    @NotNull
    @DecimalMin("0.0")
    private BigDecimal originalPrice;

    @DecimalMin("0.0")
    private BigDecimal salePrice;

    private ProductStatus status;

    @NotEmpty
    @Valid
    private List<VariantAttributeRequest> attributes;
}