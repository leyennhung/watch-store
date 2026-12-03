package com.watchstore.shipping.ghn.dto.request;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Builder;
import lombok.Getter;

import java.util.List;

@Getter
@Builder
public class GhnCancelOrderRequest {

    @JsonProperty("order_codes")
    private List<String> orderCodes;
}