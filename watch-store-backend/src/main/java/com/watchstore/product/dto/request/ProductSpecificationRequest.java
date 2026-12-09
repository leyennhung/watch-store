package com.watchstore.product.dto.request;

import com.watchstore.product.enums.SpecificationDataType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProductSpecificationRequest {
    @NotBlank
    private String name;
    private String unit;
    @NotNull
    private SpecificationDataType dataType;
    private String valueText;
    private BigDecimal valueNumber;
}