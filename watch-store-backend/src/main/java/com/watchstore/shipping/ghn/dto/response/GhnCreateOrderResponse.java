package com.watchstore.shipping.ghn.dto.response;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.databind.PropertyNamingStrategies;
import com.fasterxml.jackson.databind.annotation.JsonNaming;
import lombok.Data;

import java.math.BigDecimal;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)
@JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
public class GhnCreateOrderResponse {

    private String orderCode;
    private String sortCode;
    private String transType;
    private String expectedDeliveryTime;
    private BigDecimal totalFee;
    private BigDecimal insuranceFee;
}