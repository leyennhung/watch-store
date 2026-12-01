package com.watchstore.order.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CreateOrderRequest {

    @NotBlank(message = "Quote token is required")
    @Pattern(
            regexp = "^[A-Za-z0-9_-]{43}$",
            message = "Invalid quote token"
    )
    private String quoteToken;

    @Size(max = 500, message = "Note must not exceed 500 characters")
    private String note;
}
