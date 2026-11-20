package com.watchstore.product.dto.request;

import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProductSpecificationRequest {

    @NotNull
    private Long specificationId;

    private String valueText;

    private BigDecimal valueNumber;
}