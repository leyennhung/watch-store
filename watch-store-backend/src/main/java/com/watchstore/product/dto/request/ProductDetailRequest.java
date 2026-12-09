package com.watchstore.product.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ProductDetailRequest {

    @NotBlank(message = "Slug sản phẩm không được để trống")
    private String slug;
}