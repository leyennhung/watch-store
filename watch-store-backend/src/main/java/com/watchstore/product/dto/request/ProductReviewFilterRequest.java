package com.watchstore.product.dto.request;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class ProductReviewFilterRequest {

    @NotNull
    @Min(0)
    private Integer page = 0;

    @NotNull
    @Min(1)
    @Max(50)
    private Integer size = 10;

    @Min(1)
    @Max(5)
    private Integer rating;
}
