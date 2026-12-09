package com.watchstore.report.dto.response;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Getter
@Builder
public class RevenueReportResponse {
    private final LocalDate from;
    private final LocalDate to;
    private final String currency;
    private final String granularity;
    private final Summary summary;
    private final List<TrendPoint> trend;
    private final List<BrandRevenue> byBrand;
    private final List<PaymentBreakdown> byPaymentMethod;
    private final List<TopProduct> topProducts;

    public enum CostStatus { KNOWN, ESTIMATED, INCOMPLETE }

    @Getter
    @Builder
    public static class Summary {
        private final BigDecimal netRevenue;
        private final BigDecimal costOfGoodsSold;
        private final BigDecimal grossProfit;
        private final long completedOrders;
        private final long missingCostUnits;
        private final CostStatus costStatus;
    }

    @Getter
    @Builder
    public static class TrendPoint {
        private final LocalDate date;
        private final BigDecimal netRevenue;
        private final BigDecimal costOfGoodsSold;
        private final BigDecimal grossProfit;
        private final CostStatus costStatus;
    }

    @Getter
    @Builder
    public static class BrandRevenue {
        private final long brandId;
        private final String brandName;
        private final BigDecimal netRevenue;
    }

    @Getter
    @Builder
    public static class PaymentBreakdown {
        private final String paymentMethod;
        private final BigDecimal collectedAmount;
    }

    @Getter
    @Builder
    public static class TopProduct {
        private final long variantId;
        private final String productName;
        private final String productSlug;
        private final String imageUrl;
        private final String brandName;
        private final List<String> categoryNames;
        private final String sku;
        private final long quantitySold;
        private final BigDecimal netRevenue;
        private final BigDecimal costOfGoodsSold;
        private final BigDecimal grossProfit;
        private final CostStatus costStatus;
    }
}
