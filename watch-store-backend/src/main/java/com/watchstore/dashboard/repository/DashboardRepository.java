package com.watchstore.dashboard.repository;

import com.watchstore.order.entity.Order;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

public interface DashboardRepository extends Repository<Order, UUID> {

    // Đếm đơn hôm nay, hôm qua và đơn đang chờ xử lý.
    @Query(value = """
        SELECT
            (SELECT COUNT(*) FROM orders WHERE created_at >= :today AND created_at < :tomorrow) AS ordersToday,
            (SELECT COUNT(*) FROM orders WHERE created_at >= :yesterday AND created_at < :today) AS ordersYesterday,
            (SELECT COUNT(*) FROM orders WHERE status = 'PENDING_CONFIRMATION') AS awaitingConfirmation,
            (SELECT COUNT(*) FROM orders WHERE status = 'CONFIRMED' AND shipped_at IS NULL) AS awaitingDispatch,
            (SELECT COUNT(*) FROM products) AS totalProducts,
            (SELECT COUNT(*) FROM product_variants) AS totalVariants,
            (SELECT COALESCE(SUM(GREATEST(stock_quantity - reserved_quantity, 0)), 0)
             FROM product_variants) AS availableStock,
            (SELECT COUNT(*) FROM product_variants
             WHERE stock_quantity - reserved_quantity <= min_stock) AS stockAlertCount,
            (SELECT COUNT(*) FROM stock_receipts WHERE status = 'PENDING') AS pendingReceipts,
            (SELECT COUNT(*) FROM payments payment
             WHERE payment.status = 'REFUND_PENDING'
               AND NOT EXISTS (
                  SELECT 1 FROM payment_refunds refund
                  WHERE refund.payment_id = payment.id
                    AND refund.status IN ('SUBMITTING', 'PROCESSING', 'SUCCEEDED')
               )) AS refundsToHandle
        """, nativeQuery = true)
    OverviewCounts findOverviewCounts(@Param("yesterday") LocalDateTime yesterday,
                                      @Param("today") LocalDateTime today,
                                      @Param("tomorrow") LocalDateTime tomorrow);

    // Đếm đơn mới theo ngày tạo và đơn hoàn thành theo ngày hoàn thành.
    @Query(value = """
        SELECT activity.day AS day, SUM(activity.created_count) AS newOrders,
               SUM(activity.completed_count) AS completedOrders
        FROM (
            SELECT DATE(created_at) AS day, COUNT(*) AS created_count, 0 AS completed_count
            FROM orders WHERE created_at >= :start AND created_at < :end
            GROUP BY DATE(created_at)
            UNION ALL
            SELECT DATE(completed_at) AS day, 0 AS created_count, COUNT(*) AS completed_count
            FROM orders WHERE completed_at >= :start AND completed_at < :end
            GROUP BY DATE(completed_at)
        ) activity
        GROUP BY activity.day
        ORDER BY activity.day
        """, nativeQuery = true)
    List<OrderActivity> findOrderActivity(@Param("start") LocalDateTime start, @Param("end") LocalDateTime end);

    // Nhóm các đơn được tạo trong kỳ theo trạng thái hiện tại.
    @Query(value = """
        SELECT status AS status, COUNT(*) AS total
        FROM orders WHERE created_at >= :start AND created_at < :end
        GROUP BY status
        """, nativeQuery = true)
    List<OrderStatusCount> findOrderStatusCounts(@Param("start") LocalDateTime start, @Param("end") LocalDateTime end);

    // Lấy ba SKU bán nhiều nhất từ các đơn hoàn thành trong bảy ngày.
    @Query(value = """
        SELECT variant.id AS variantId, product.name AS productName, product.slug AS productSlug,
               variant.sku AS sku, sold.quantity AS quantitySold,
               (SELECT image.url FROM product_images image
                WHERE image.product_id = product.id AND image.type = 'MAIN'
                ORDER BY image.sort_order, image.id LIMIT 1) AS imageUrl
        FROM (
            SELECT item.variant_id, SUM(item.quantity) AS quantity
            FROM order_items item
            JOIN orders sales_order ON sales_order.id = item.order_id
            WHERE sales_order.completed_at >= :start AND sales_order.completed_at < :end
            GROUP BY item.variant_id
            ORDER BY quantity DESC, item.variant_id
            LIMIT 3
        ) sold
        JOIN product_variants variant ON variant.id = sold.variant_id
        JOIN products product ON product.id = variant.product_id
        ORDER BY sold.quantity DESC, variant.id
        """, nativeQuery = true)
    List<TopProductRow> findTopProducts(@Param("start") LocalDateTime start, @Param("end") LocalDateTime end);

    // Hiển thị các SKU có tồn khả dụng thấp nhất trước.
    @Query(value = """
        SELECT variant.id AS variantId, product.name AS productName, variant.sku AS sku,
               variant.stock_quantity AS stockQuantity, variant.reserved_quantity AS reservedQuantity,
               GREATEST(variant.stock_quantity - variant.reserved_quantity, 0) AS availableQuantity,
               variant.min_stock AS minStock
        FROM product_variants variant
        JOIN products product ON product.id = variant.product_id
        WHERE variant.stock_quantity - variant.reserved_quantity <= variant.min_stock
        ORDER BY availableQuantity, variant.id
        LIMIT 5
        """, nativeQuery = true)
    List<StockAlertRow> findStockAlerts();

    // Lấy năm đơn mới nhất và tên người đặt để hiển thị trên Dashboard.
    @Query(value = """
        SELECT sales_order.id AS orderId, sales_order.order_code AS orderCode,
               COALESCE(NULLIF(customer.full_name, ''), sales_order.recipient_name) AS customerName, sales_order.created_at AS createdAt,
               sales_order.payment_method AS paymentMethod, sales_order.status AS status
        FROM orders sales_order
        JOIN users customer ON customer.id = sales_order.user_id
        ORDER BY sales_order.created_at DESC, sales_order.id DESC
        LIMIT 5
        """, nativeQuery = true)
    List<RecentOrderRow> findRecentOrders();

    // Lấy năm sản phẩm mới tạo kèm ảnh chính và thương hiệu.
    @Query(value = """
        SELECT product.id AS productId, product.name AS productName, product.slug AS productSlug,
               product.created_at AS createdAt, product.status AS status, brand.name AS brandName,
               (SELECT image.url FROM product_images image
                WHERE image.product_id = product.id AND image.type = 'MAIN'
                ORDER BY image.sort_order, image.id LIMIT 1) AS imageUrl
        FROM products product
        JOIN brands brand ON brand.id = product.brand_id
        ORDER BY product.created_at DESC, product.id DESC
        LIMIT 5
        """, nativeQuery = true)
    List<LatestProductRow> findLatestProducts();

    interface OverviewCounts {
        long getOrdersToday();
        long getOrdersYesterday();
        long getAwaitingConfirmation();
        long getAwaitingDispatch();
        long getTotalProducts();
        long getTotalVariants();
        long getAvailableStock();
        long getStockAlertCount();
        long getPendingReceipts();
        long getRefundsToHandle();
    }

    interface OrderActivity {
        LocalDate getDay();
        long getNewOrders();
        long getCompletedOrders();
    }

    interface OrderStatusCount {
        String getStatus();
        long getTotal();
    }

    interface TopProductRow {
        long getVariantId();
        String getProductName();
        String getProductSlug();
        String getSku();
        long getQuantitySold();
        String getImageUrl();
    }

    interface StockAlertRow {
        long getVariantId();
        String getProductName();
        String getSku();
        int getStockQuantity();
        int getReservedQuantity();
        int getAvailableQuantity();
        int getMinStock();
    }

    interface RecentOrderRow {
        String getOrderId();
        String getOrderCode();
        String getCustomerName();
        LocalDateTime getCreatedAt();
        String getPaymentMethod();
        String getStatus();
    }

    interface LatestProductRow {
        long getProductId();
        String getProductName();
        String getProductSlug();
        LocalDateTime getCreatedAt();
        String getStatus();
        String getBrandName();
        String getImageUrl();
    }
}
