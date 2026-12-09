package com.watchstore.order.dto.request;

import com.watchstore.order.enums.OrderStatus;
import com.watchstore.order.enums.OrderReturnRequestStatus;
import com.watchstore.payment.enums.PaymentMethod;
import com.watchstore.payment.enums.PaymentStatus;
import jakarta.validation.constraints.*;
import lombok.Data;
import org.springframework.format.annotation.DateTimeFormat;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Data
public class AdminOrderFilterRequest {

    @Size(max = 200)
    private String q;

    private List<OrderStatus> status;
    private OrderReturnRequestStatus returnRequestStatus;
    private PaymentMethod paymentMethod;
    private PaymentStatus paymentStatus;
    private UUID userId;

    @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
    private LocalDate fromDate;

    @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
    private LocalDate toDate;

    @NotNull
    @Min(0)
    private Integer page = 0;

    @NotNull
    @Min(1)
    @Max(100)
    private Integer size = 10;

    @Pattern(regexp = "newest|oldest|total-asc|total-desc")
    private String sort = "newest";
}
