package com.watchstore.shipping.repository;

import com.watchstore.shipping.entity.Shipment;
import com.watchstore.shipping.enums.ShipmentStatus;
import com.watchstore.shipping.enums.ShippingProvider;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ShipmentRepository extends JpaRepository<Shipment, UUID> {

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

    // Kiểm tra vận đơn thuộc đúng đơn hàng.
    Optional<Shipment> findByIdAndOrder_Id(UUID id, UUID orderId);

    // Kiểm tra đơn hàng có vận đơn đang chặn thao tác.
    boolean existsByOrder_IdAndStatusNotIn(
            UUID orderId, Collection<ShipmentStatus> statuses);

    // Tìm vận đơn đang chặn thao tác.
    Optional<Shipment> findFirstByOrder_IdAndStatusNotIn(
            UUID orderId, Collection<ShipmentStatus> statuses);

    // Phân trang theo ID để lỗi của một vận đơn không làm nghẽn cả hàng đợi.
    interface SyncCandidate {
        UUID getShipmentId();
        UUID getOrderId();
    }

    @Query("""
        SELECT s.id AS shipmentId, s.order.id AS orderId FROM Shipment s
        WHERE s.provider = :provider AND s.status IN :statuses
          AND s.order.status IN :orderStatuses
          AND (:cursor IS NULL OR s.id > :cursor)
          AND (s.status <> com.watchstore.shipping.enums.ShipmentStatus.RECONCILIATION_REQUIRED
               OR (s.manualReviewRequired = false AND
                   (s.nextReconciliationAt IS NULL OR s.nextReconciliationAt <= :now)))
          AND (s.status NOT IN :processing OR s.operationStartedAt IS NULL
               OR s.operationStartedAt <= :cutoff)
        ORDER BY s.id ASC
    """)
    List<SyncCandidate> findSyncCandidates(
            @Param("provider") ShippingProvider provider,
            @Param("statuses") Collection<ShipmentStatus> statuses,
            @Param("orderStatuses") Collection<com.watchstore.order.enums.OrderStatus> orderStatuses,
            @Param("cursor") UUID cursor,
            @Param("processing") Collection<ShipmentStatus> processing,
            @Param("cutoff") java.time.LocalDateTime cutoff,
            @Param("now") java.time.LocalDateTime now,
            org.springframework.data.domain.Pageable pageable);

    @Query("""
        SELECT s.id AS shipmentId, s.order.id AS orderId FROM Shipment s
        WHERE s.provider = :provider AND s.trackingCode = :trackingCode
    """)
    Optional<SyncCandidate> findSyncCandidate(
            @Param("provider") ShippingProvider provider,
            @Param("trackingCode") String trackingCode);

    default boolean existsBlockingShipment(UUID orderId) {
        return existsByOrder_IdAndStatusNotIn(orderId,
                List.of(ShipmentStatus.CANCELLED, ShipmentStatus.CREATE_FAILED));
    }
}