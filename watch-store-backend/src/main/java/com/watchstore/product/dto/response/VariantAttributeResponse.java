package com.watchstore.product.dto.response;

import lombok.*;

@Getter
@Setter
@Builder
public class VariantAttributeResponse {
    private String attributeName;
    private String attributeValue;
}