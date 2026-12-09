package com.watchstore.order.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class ReviewOrderReturnRequest {

    @NotNull
    private Boolean approved;

    // Khách có thể đọc ghi chú này, ví dụ hướng dẫn bàn giao hàng.
    @NotBlank
    @Size(max = 255)
    private String note;
}