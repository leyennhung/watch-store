package com.watchstore.order.repository;

import com.watchstore.order.dto.response.AdminOrderStatsResponse;
import com.watchstore.order.entity.Order;
import com.watchstore.order.enums.OrderStatus;
import jakarta.persistence.LockModeType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface OrderRepository extends
        JpaRepository<Order, UUID>,
        JpaSpecificationExecutor<Order> {

    Optional<Order> findByOrderCode(String orderCode);

    boolean existsByOrderCode(String orderCode);

    // Khách hàng xem đơn của mình
    Optional<Order> findByIdAndUser_Id(UUID id, UUID userId);
    //Chống tạo trùng đơn
    Optional<Order> findByUser_IdAndIdempotencyKey(
            UUID userId, String idempotencyKey
    );
    // Lịch sử đơn hàng
    Page<Order> findByUser_Id(UUID userId, Pageable pageable);

    // Tính chi tiêu đã thu trừ hoàn tiền trên các đơn từng hoàn thành.
    @Query(value = """
        SELECT COUNT(*) AS totalOrders,
               COUNT(customer_order.completed_at) AS completedOrders,
               MAX(customer_order.created_at) AS latestOrderAt,
               (
                   SELECT COALESCE(SUM(payment.amount - payment.refunded_amount), 0)
                   FROM payments payment
                   JOIN orders paid_order ON paid_order.id = payment.order_id
                   WHERE paid_order.user_id = :userId
                     AND paid_order.completed_at IS NOT NULL
                     AND payment.paid_at IS NOT NULL
               ) AS netSpent
        FROM orders customer_order
        WHERE customer_order.user_id = :userId
        """, nativeQuery = true)
    CustomerOrderSummaryProjection summarizeCustomerOrders(@Param("userId") String userId);

    Page<Order> findByUser_IdAndStatus(
            UUID userId, OrderStatus status, Pageable pageable
    );
    //
    Page<Order> findByStatus(OrderStatus status, Pageable pageable);
    //Xác nhận, thanh toán, xuất kho
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT o FROM Order o WHERE o.id = :id")
    Optional<Order> findByIdForUpdate(@Param("id") UUID id);

        //Khách hàng hủy đơn
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT o FROM Order o WHERE o.id = :id AND o.user.id = :userId")
    Optional<Order> findByIdAndUserIdForUpdate(
            @Param("id") UUID id,
            @Param("userId") UUID userId
    );

    //Scheduled job xử lý đơn hết hạn
    @Query("""
        SELECT o.id FROM Order o
        WHERE o.status = :status
          AND o.expiresAt <= :now
        ORDER BY o.expiresAt ASC
    """)
    List<UUID> findExpiredOrderIds(
            @Param("status") OrderStatus status,
            @Param("now") LocalDateTime now,
            Pageable pageable
    );

    // Tải thông tin khách hàng cùng đơn hàng khi truy vấn phân trang.
    @Override
    @EntityGraph(attributePaths = "user")
    Page<Order> findAll(Specification<Order> spec, Pageable pageable);

    // Thống kê toàn bộ đơn hàng dành cho Admin/Staff.
    @Query("""
    SELECT new com.watchstore.order.dto.response.AdminOrderStatsResponse(
        COUNT(o),
        COALESCE(SUM(CASE WHEN o.status = 'PENDING_CONFIRMATION' THEN 1L ELSE 0L END), 0L),
        COALESCE(SUM(CASE WHEN o.status = 'SHIPPING' THEN 1L ELSE 0L END), 0L),
        COALESCE(SUM(CASE WHEN o.status IN ('DELIVERED', 'COMPLETED') THEN 1L ELSE 0L END), 0L),
        COALESCE(SUM(CASE WHEN o.paymentStatus = 'PAID' THEN 1L ELSE 0L END), 0L),
        COALESCE(SUM(CASE
            WHEN o.status IN ('PENDING_CONFIRMATION', 'CONFIRMED', 'SHIPPING', 'DELIVERED', 'COMPLETED')
            THEN o.totalAmount ELSE 0 END), 0)
    )
    FROM Order o
    """)
    AdminOrderStatsResponse getAdminOrderStats();
}