package com.watchstore.order.repository;

import com.watchstore.order.entity.OrderItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {
    List<OrderItem> findByOrder_IdOrderByIdAsc(UUID orderId);
    Optional<OrderItem> findByIdAndOrder_Id(Long id, UUID orderId);
    Optional<OrderItem> findByOrder_IdAndVariant_Id(UUID orderId, Long variantId);
    boolean existsByOrder_IdAndVariant_Id(UUID orderId, Long variantId);

    // Lấy sản phẩm của nhiều đơn hàng trong một truy vấn.
    List<OrderItem> findByOrder_IdInOrderByIdAsc(Collection<UUID> orderIds);
}