package com.watchstore.checkout.dto.response;

import lombok.*;

import java.math.BigDecimal;
import java.time.Instant;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ShippingOptionResponse {

    private Integer serviceId;
    private String serviceName;
    private BigDecimal fee;
    private Instant estimatedDeliveryTime;
}
