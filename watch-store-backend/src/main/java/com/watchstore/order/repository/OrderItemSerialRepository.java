package com.watchstore.order.repository;

import com.watchstore.order.entity.OrderItemSerial;
import org.springframework.data.jpa.repository.JpaRepository;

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
}