package com.watchstore.shipping.repository;

import com.watchstore.shipping.entity.Shipment;
import com.watchstore.shipping.enums.ShipmentStatus;
import com.watchstore.shipping.enums.ShippingProvider;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ShipmentRepository
        extends JpaRepository<Shipment, UUID> {

    List<Shipment> findByOrder_IdOrderByCreatedAtDesc(UUID orderId);

    Optional<Shipment> findByProviderAndTrackingCode(
            ShippingProvider provider, String trackingCode
    );

    Optional<Shipment> findByProviderAndClientOrderCode(
            ShippingProvider provider, String clientOrderCode
    );

    List<Shipment> findByOrder_IdAndStatus(
            UUID orderId, ShipmentStatus status
    );

    Optional<Shipment> findFirstByOrder_IdOrderByCreatedAtDesc(
            UUID orderId
    );

    @Query("""
        SELECT s.order.id FROM Shipment s
        WHERE s.provider = :provider
          AND s.trackingCode = :trackingCode
    """)
    Optional<UUID> findOrderIdByTrackingCode(
            @Param("provider") ShippingProvider provider,
            @Param("trackingCode") String trackingCode
    );

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT s FROM Shipment s WHERE s.id = :id")
    Optional<Shipment> findByIdForUpdate(@Param("id") UUID id);

    // kiểm tra đơn đã có bản ghi shipment chưa
    boolean existsByOrder_Id(UUID orderId);

}