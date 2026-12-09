package com.watchstore.product.dto.response;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.util.List;

@Getter
@Builder
public class ProductReviewPageResponse {
    private List<ProductReviewResponse> data;
    private int page;
    private int size;
    private long totalElements;
    private long totalReviews;
    private BigDecimal averageRating;
}
