package com.watchstore.warranty.dto.response;

import com.watchstore.warranty.enums.WarrantyStatus;
import com.watchstore.product.enums.WarrantyUnit;
import lombok.Builder;
import lombok.Getter;
import java.time.LocalDate;

@Getter
@Builder
public class WarrantyLookupResponse {
    private String serialNumber, productName, productSlug, sku, imageUrl, warrantyDescription;
    private WarrantyStatus warrantyStatus;
    private Integer warrantyDuration;
    private WarrantyUnit warrantyUnit;
    private LocalDate warrantyStartDate, warrantyEndDate;
    private Long remainingDays;
}
