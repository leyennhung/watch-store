package com.watchstore.order.dto.response;

import com.watchstore.product.enums.SerialNumberStatus;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDate;

@Data
@Builder
public class OrderSerialResponse {

    private Long serialId;
    private String serialNumber;
    private SerialNumberStatus status;
    private LocalDate warrantyStartDate;
    private LocalDate warrantyEndDate;
}