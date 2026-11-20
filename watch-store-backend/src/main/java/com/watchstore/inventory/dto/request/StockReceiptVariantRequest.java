package com.watchstore.inventory.dto.request;

import jakarta.validation.constraints.*;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
public class StockReceiptVariantRequest {

    @NotNull(message = "Variant ID is required")
    @Positive
    private Long variantId;

    @NotEmpty(message = "Serial numbers are required")
    private List<
            @NotBlank
            @Size(max = 100)
                    String
            > serialNumbers;
}