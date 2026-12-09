package com.watchstore.order.repository;

import com.watchstore.order.entity.OrderItemSerial;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface OrderItemSerialRepository extends JpaRepository<OrderItemSerial, Long> {

    List<OrderItemSerial> findByOrderItem_Id(Long orderItemId);

    List<OrderItemSerial> findByOrderItem_IdAndReleasedAtIsNull(Long orderItemId);

    List<OrderItemSerial> findByOrderItem_Order_Id(UUID orderId);

    List<OrderItemSerial> findByOrderItem_Order_IdAndReleasedAtIsNull(UUID orderId);

    List<OrderItemSerial> findBySerialNumber_IdOrderByAssignedAtDesc(Long serialNumberId);

    Optional<OrderItemSerial> findBySerialNumber_IdAndReleasedAtIsNull(Long serialNumberId);

    long countByOrderItem_IdAndReleasedAtIsNull(Long orderItemId);

    boolean existsBySerialNumber_IdAndReleasedAtIsNull(Long serialNumberId);

    //Lấy serial active theo dòng sản phẩm
    @Query("""
    SELECT a FROM OrderItemSerial a
    JOIN FETCH a.serialNumber
    WHERE a.orderItem.id = :orderItemId
      AND a.releasedAt IS NULL
    ORDER BY a.id ASC
    """)
    List<OrderItemSerial> findActiveAssignments(@Param("orderItemId") Long orderItemId);

    // lấy toàn bộ serial active
    @Query("""
    SELECT a FROM OrderItemSerial a
    JOIN FETCH a.serialNumber
    JOIN FETCH a.orderItem
    WHERE a.orderItem.order.id = :orderId
      AND a.releasedAt IS NULL
    ORDER BY a.id ASC
    """)
    List<OrderItemSerial> findActiveAssignmentsByOrderId(@Param("orderId") UUID orderId);

}