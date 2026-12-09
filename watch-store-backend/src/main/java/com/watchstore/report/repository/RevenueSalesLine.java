package com.watchstore.report.repository;

import java.math.BigDecimal;
import java.time.LocalDateTime;

// Dữ liệu của một dòng bán để tổng hợp báo cáo.
public interface RevenueSalesLine {
    String getOrderId();
    LocalDateTime getCompletedAt();
    String getPaymentMethod();
    BigDecimal getDiscount();
    BigDecimal getOrderTotal();
    BigDecimal getCollected();
    BigDecimal getRefunded();
    long getVariantId();
    long getProductId();
    String getProductName();
    String getProductSlug();
    String getImageUrl();
    String getSku();
    int getQuantity();
    BigDecimal getSubtotal();
    BigDecimal getOrderSubtotal();
    BigDecimal getRunningSubtotal();
    long getBrandId();
    String getBrandName();
    BigDecimal getAverageCost();
    int getPricedUnits();
    BigDecimal getReceiptCost();
}
