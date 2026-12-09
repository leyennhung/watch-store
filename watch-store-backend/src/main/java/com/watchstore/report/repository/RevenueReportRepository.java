package com.watchstore.report.repository;

import com.watchstore.order.entity.Order;
import com.watchstore.product.entity.Product;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@org.springframework.stereotype.Repository
public interface RevenueReportRepository extends Repository<Order, UUID> {

    // Lấy dòng bán, tiền thanh toán và giá vốn theo serial của các đơn trong kỳ.
    @Query(value = """
        -- 1. Chọn các đơn hoàn thành trong khoảng báo cáo.
        WITH completed_orders AS (
            SELECT id, completed_at, payment_method, discount_amount, total_amount
            FROM orders
            WHERE completed_at >= :from
              AND completed_at < :until
        ),

        -- 2. Tổng hợp tiền đã thu và hoàn theo đơn để tránh nhân đôi khi nối dòng hàng.
        order_payments AS (
            SELECT payment.order_id,
                   SUM(payment.amount) AS collected,
                   SUM(payment.refunded_amount) AS refunded
            FROM payments payment
            JOIN completed_orders orders_in_period ON orders_in_period.id = payment.order_id
            WHERE payment.paid_at IS NOT NULL
            GROUP BY payment.order_id
        ),

        -- 3. Tính tổng và tổng lũy kế của cả đơn để phân bổ tiền về từng dòng.
        order_lines AS (
            SELECT item.id,
                   item.order_id,
                   orders_in_period.completed_at,
                   orders_in_period.payment_method,
                   orders_in_period.discount_amount,
                   orders_in_period.total_amount,
                   COALESCE(payment.collected, 0) AS collected,
                   COALESCE(payment.refunded, 0) AS refunded,
                   item.variant_id,
                   variant.product_id,
                   item.product_name,
                   item.product_slug,
                   item.image_url,
                   item.sku,
                   item.quantity,
                   item.subtotal,
                   brand.id AS brand_id,
                   brand.name AS brand_name,
                   variant.average_cost,
                   SUM(item.subtotal) OVER (PARTITION BY item.order_id) AS order_subtotal,
                   SUM(item.subtotal) OVER (
                       PARTITION BY item.order_id
                       ORDER BY item.id
                       ROWS UNBOUNDED PRECEDING
                   ) AS running_subtotal
            FROM completed_orders orders_in_period
            JOIN order_items item ON item.order_id = orders_in_period.id
            JOIN product_variants variant ON variant.id = item.variant_id
            JOIN products product ON product.id = variant.product_id
            JOIN brands brand ON brand.id = product.brand_id
            LEFT JOIN order_payments payment ON payment.order_id = orders_in_period.id
        ),

        -- 4. Lọc dòng hàng sau khi đã tính tổng của cả đơn.
        matching_lines AS (
            SELECT *
            FROM order_lines
            WHERE (:brandId IS NULL OR brand_id = :brandId)
              AND (:categoryId IS NULL OR EXISTS (
                  SELECT 1
                  FROM product_categories category
                  WHERE category.product_id = order_lines.product_id
                    AND category.category_id = :categoryId
              ))
        ),

        -- 5. Lấy giá vốn của serial đã gán khi hoàn thành, nếu khớp đúng một dòng phiếu nhập.
        serial_costs AS (
            SELECT sales_line.id AS item_id,
                   assignment.serial_number_id,
                   MAX(receipt_line.unit_cost) AS unit_cost
            FROM matching_lines sales_line
            JOIN order_item_serials assignment
              ON assignment.order_item_id = sales_line.id
             AND assignment.assigned_at <= sales_line.completed_at
             AND (assignment.released_at IS NULL OR assignment.released_at >= sales_line.completed_at)
            JOIN serial_numbers serial ON serial.id = assignment.serial_number_id
            JOIN stock_receipt_serials receipt_serial ON receipt_serial.serial_number = serial.serial_number
            JOIN stock_receipt_lines receipt_line
              ON receipt_line.id = receipt_serial.receipt_line_id
             AND receipt_line.variant_id = sales_line.variant_id
            JOIN stock_receipts receipt
              ON receipt.id = receipt_line.receipt_id
             AND receipt.status = 'COMPLETED'
             AND receipt.completed_at <= assignment.assigned_at
            GROUP BY sales_line.id, assignment.serial_number_id
            HAVING COUNT(DISTINCT receipt_line.id) = 1
        ),

        -- 6. Gom tiền vốn và số serial đã có giá theo từng dòng bán.
        line_costs AS (
            SELECT item_id,
                   COUNT(unit_cost) AS priced_units,
                   SUM(unit_cost) AS cost
            FROM serial_costs
            GROUP BY item_id
        )

        SELECT sales_line.order_id AS orderId,
               sales_line.completed_at AS completedAt,
               sales_line.payment_method AS paymentMethod,
               sales_line.discount_amount AS discount,
               sales_line.total_amount AS orderTotal,
               sales_line.collected AS collected,
               sales_line.refunded AS refunded,
               sales_line.variant_id AS variantId,
               sales_line.product_id AS productId,
               sales_line.product_name AS productName,
               sales_line.product_slug AS productSlug,
               sales_line.image_url AS imageUrl,
               sales_line.sku AS sku,
               sales_line.quantity AS quantity,
               sales_line.subtotal AS subtotal,
               sales_line.order_subtotal AS orderSubtotal,
               sales_line.running_subtotal AS runningSubtotal,
               sales_line.brand_id AS brandId,
               sales_line.brand_name AS brandName,
               sales_line.average_cost AS averageCost,
               COALESCE(cost.priced_units, 0) AS pricedUnits,
               COALESCE(cost.cost, 0) AS receiptCost
        FROM matching_lines sales_line
        LEFT JOIN line_costs cost ON cost.item_id = sales_line.id
        ORDER BY sales_line.completed_at, sales_line.order_id, sales_line.id
        """, nativeQuery = true)
    List<RevenueSalesLine> findLines(
            @Param("from") LocalDateTime from,
            @Param("until") LocalDateTime until,
            @Param("brandId") Long brandId,
            @Param("categoryId") Long categoryId
    );
    // Lấy thông tin danh mục và ảnh cho các sản phẩm trong bảng bán chạy.
    @Query("""
        SELECT DISTINCT product
        FROM Product product
        LEFT JOIN FETCH product.categories
        LEFT JOIN FETCH product.images
        WHERE product.id IN :productIds
        """)
    List<Product> findTopProductDetails(@Param("productIds") List<Long> productIds);
}
