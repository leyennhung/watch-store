package com.watchstore.order.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class CreateOrderReturnRequest {

    @NotBlank
    @Size(max = 255)
    private String reason;
}