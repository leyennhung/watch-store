package com.watchstore.wishlist.dto.response;

import lombok.Builder;
import lombok.Value;

import java.math.BigDecimal;

@Value
@Builder
public class WishlistItemResponse {
    long productId;
    String name;
    String slug;
    String brandName;
    String status;
    String imageUrl;
    BigDecimal price;
    boolean inStock;
}
