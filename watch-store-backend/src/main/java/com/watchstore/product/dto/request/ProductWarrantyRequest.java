package com.watchstore.product.dto.request;

import com.watchstore.product.enums.WarrantyUnit;
import jakarta.validation.constraints.*;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProductWarrantyRequest {

    @NotNull
    @Min(1)
    private Integer duration;

    @NotNull
    private WarrantyUnit unit;

    private String description;
}