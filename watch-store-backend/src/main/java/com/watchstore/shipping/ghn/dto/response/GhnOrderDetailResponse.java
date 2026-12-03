package com.watchstore.shipping.ghn.dto.response;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.databind.PropertyNamingStrategies;
import com.fasterxml.jackson.databind.annotation.JsonNaming;
import lombok.Data;

import java.math.BigDecimal;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)
@JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
public class GhnOrderDetailResponse {

    private String orderCode;
    private String clientOrderCode;
    private String status;

    private Integer serviceId;
    private Integer serviceTypeId;

    private Integer weight;
    private Integer length;
    private Integer width;
    private Integer height;

    private BigDecimal codAmount;
    private BigDecimal insuranceValue;

    private String leadtime;
    private String createdDate;
    private String updatedDate;
}