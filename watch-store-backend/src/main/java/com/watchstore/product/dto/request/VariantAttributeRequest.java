package com.watchstore.product.dto.request;

import jakarta.validation.constraints.NotNull;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class VariantAttributeRequest {

    @NotNull
    private Long attributeId;

    @NotNull
    private Long attributeValueId;
}