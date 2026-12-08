package com.watchstore.inventory.dto.response;

import com.watchstore.inventory.entity.StockReceiptStatus;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Getter
@Builder
public class StockReceiptResponse {
    private Long id;
    private String receiptCode;
    private String supplierName;
    private String reference;
    private String note;
    private String operatorName;
    private StockReceiptStatus status;
    private LocalDateTime completedAt;
    private List<Line> lines;

    @Getter
    @Builder
    public static class Line {
        private Long variantId;
        private String productName;
        private String sku;
        private int quantity;
        private BigDecimal unitCost;
        private List<String> serialNumbers;
    }
}
