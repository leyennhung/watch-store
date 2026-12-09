package com.watchstore.shipping.ghn.dto.request;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class GhnOrderDetailRequest {

    @JsonProperty("order_code")
    private String orderCode;
}