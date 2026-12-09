package com.watchstore.shipping.ghn.dto.response;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
// Tính phí vận chuyển
@Getter
@Setter
@JsonIgnoreProperties(ignoreUnknown = true)
public class GhnFeeResponse {

    private BigDecimal total;

    // Phí dịch vụ giao hàng.
    @JsonAlias("service_fee")
    private BigDecimal serviceFee;

    // Phí bảo hiểm hàng hóa.
    @JsonAlias("insurance_fee")
    private BigDecimal insuranceFee;

    // Giá trị giảm phí vận chuyển.
    @JsonAlias("coupon_value")
    private BigDecimal couponValue;

    // Phí thu hộ.
    @JsonAlias("cod_fee")
    private BigDecimal codFee;
}