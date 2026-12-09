package com.watchstore.product.dto.request;

import com.watchstore.product.enums.Gender;
import com.watchstore.product.enums.ProductStatus;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import lombok.*;

import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AttributeValueCreateRequest {
    @NotBlank
    @Size(max = 100)
    private String value;

    @Size(max = 20)
    private String colorCode;
}
