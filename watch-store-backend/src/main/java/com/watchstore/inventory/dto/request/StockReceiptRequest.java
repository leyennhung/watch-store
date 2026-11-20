package com.watchstore.inventory.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
public class StockReceiptRequest {

    private String note;

    @NotEmpty(message = "At least one variant is required")
    @Valid
    private List<StockReceiptVariantRequest> variants;
}