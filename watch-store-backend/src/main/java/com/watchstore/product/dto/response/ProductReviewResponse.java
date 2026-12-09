package com.watchstore.product.dto.response;

import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@Builder
public class ProductReviewResponse {
    private Long reviewId;
    private String authorName;
    private Integer rating;
    private String comment;
    private LocalDateTime createdAt;
}
