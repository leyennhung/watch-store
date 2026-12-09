package com.watchstore.order.dto.request;

import com.watchstore.order.enums.OrderStatus;
import com.watchstore.payment.enums.PaymentStatus;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class OrderFilterRequest {

    private OrderStatus status;
    private PaymentStatus paymentStatus;

    @NotNull
    @Min(0)
    private Integer page = 0;

    @NotNull
    @Min(1)
    @Max(50)
    private Integer size = 10;
}
