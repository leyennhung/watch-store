package com.watchstore.inventory.dto.request;

import jakarta.validation.constraints.*;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.util.List;

@Getter
@Setter
public class StockReceiptVariantRequest {

    @NotNull(message = "Variant ID is required")
    @Positive
    private Long variantId;

    @PositiveOrZero
    @Digits(integer = 13, fraction = 2)
    private BigDecimal unitCost;

    @NotEmpty(message = "Serial numbers are required")
    private List<
            @NotBlank
            @Size(max = 100)
                    String
            > serialNumbers;
}