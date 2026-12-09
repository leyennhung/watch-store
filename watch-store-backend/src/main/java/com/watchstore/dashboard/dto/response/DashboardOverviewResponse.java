package com.watchstore.dashboard.dto.response;

import lombok.Builder;
import lombok.Value;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Value
@Builder
public class DashboardOverviewResponse {
    LocalDate from;
    LocalDate to;
    LocalDate asOfDate;
    Summary summary;
    List<OrderTrendPoint> orderTrend;
    List<OrderStatusTotal> orderStatuses;
    WorkQueue workQueue;
    List<TopProduct> topProducts;
    List<StockAlert> stockAlerts;
    List<RecentOrder> recentOrders;
    List<LatestProduct> latestProducts;

    @Value
    @Builder
    public static class Summary {
        long ordersToday;
        long ordersYesterday;
        long ordersChange;
        long pendingOrders;
        long totalProducts;
        long totalVariants;
        long availableStock;
        long stockAlertCount;
    }

    @Value
    public static class OrderTrendPoint {
        LocalDate date;
        long newOrders;
        long completedOrders;
    }

    @Value
    public static class OrderStatusTotal {
        String status;
        long count;
    }

    @Value
    public static class WorkQueue {
        long awaitingConfirmation;
        long awaitingDispatch;
        long pendingReceipts;
        long refundsToHandle;
    }

    @Value
    @Builder
    public static class TopProduct {
        long variantId;
        String productName;
        String productSlug;
        String sku;
        long quantitySold;
        String imageUrl;
    }

    @Value
    @Builder
    public static class StockAlert {
        long variantId;
        String productName;
        String sku;
        int stockQuantity;
        int reservedQuantity;
        int availableQuantity;
        int minStock;
        String status;
    }

    @Value
    @Builder
    public static class RecentOrder {
        String orderId;
        String orderCode;
        String customerName;
        LocalDateTime createdAt;
        String paymentMethod;
        String status;
    }

    @Value
    @Builder
    public static class LatestProduct {
        long productId;
        String productName;
        String productSlug;
        LocalDateTime createdAt;
        String status;
        String brandName;
        String imageUrl;
    }
}
