package com.watchstore.order.dto.response;

import com.watchstore.product.enums.SerialNumberStatus;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class OrderSerialResponse {

    private Long serialId;
    private String serialNumber;
    private SerialNumberStatus status;
}