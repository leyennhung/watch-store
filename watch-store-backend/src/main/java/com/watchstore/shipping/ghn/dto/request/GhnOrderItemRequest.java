package com.watchstore.shipping.ghn.dto.request;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class GhnOrderItemRequest {

    private String name;
    private String code;
    private Integer quantity;
    private Long price;
}