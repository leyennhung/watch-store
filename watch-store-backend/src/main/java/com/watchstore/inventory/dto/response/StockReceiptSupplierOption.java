package com.watchstore.inventory.dto.response;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class StockReceiptSupplierOption {
    private final Long id;
    private final String code;
    private final String name;
}
