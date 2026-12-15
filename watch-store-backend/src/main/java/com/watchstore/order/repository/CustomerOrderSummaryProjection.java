package com.watchstore.order.repository;

import java.math.BigDecimal;
import java.time.LocalDateTime;

// Số liệu mua hàng của một tài khoản khách hàng.
public interface CustomerOrderSummaryProjection {
    long getTotalOrders();
    long getCompletedOrders();
    BigDecimal getNetSpent();
    LocalDateTime getLatestOrderAt();
}
