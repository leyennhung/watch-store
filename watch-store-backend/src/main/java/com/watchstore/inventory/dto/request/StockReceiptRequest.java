package com.watchstore.inventory.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
public class StockReceiptRequest {

    @Size(max = 255)
    private String note;

    @Size(max = 255)
    private String supplierName;

    @Positive
    private Long supplierId;

    @Size(max = 100)
    private String reference;

    @NotEmpty(message = "At least one variant is required")
    @Valid
    private List<StockReceiptVariantRequest> variants;
}