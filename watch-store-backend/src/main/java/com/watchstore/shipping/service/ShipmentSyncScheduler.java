package com.watchstore.shipping.service;

import com.watchstore.order.enums.OrderStatus;
import com.watchstore.shipping.enums.ShipmentStatus;
import com.watchstore.shipping.enums.ShippingProvider;
import com.watchstore.shipping.repository.ShipmentRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Profile;
import org.springframework.data.domain.PageRequest;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.EnumSet;
import java.util.List;
import java.util.UUID;

@Slf4j
@Component
@RequiredArgsConstructor
@Profile("(dev | test) & !prod")
@ConditionalOnProperty(prefix = "ghn.sync", name = "enabled", havingValue = "true")
public class ShipmentSyncScheduler {
    private final ShipmentRepository repository;
    private final ShipmentSyncService syncService;
    private final SandboxGhnGuard guard;
    @Value("${ghn.sync.batch-size:20}")
    private int batchSize;
    private UUID cursor;

    @Scheduled(fixedDelayString = "${ghn.sync.fixed-delay-ms:300000}",
            initialDelayString = "${ghn.sync.initial-delay-ms:30000}")
    public void run() {
        guard.validate();
        var statuses = EnumSet.complementOf(EnumSet.of(
                ShipmentStatus.CANCELLED, ShipmentStatus.CREATE_FAILED, ShipmentStatus.RETURNED));
        var orderStatuses = EnumSet.of(OrderStatus.CONFIRMED, OrderStatus.SHIPPING,
                OrderStatus.DELIVERED, OrderStatus.RETURNING);
        var candidates = repository.findSyncCandidates(ShippingProvider.GHN, statuses, orderStatuses,
                cursor, List.of(ShipmentStatus.CREATING, ShipmentStatus.CANCELLING),
                LocalDateTime.now(ZoneId.of("Asia/Ho_Chi_Minh")).minusMinutes(2),
                LocalDateTime.now(ZoneId.of("Asia/Ho_Chi_Minh")),
                PageRequest.of(0, Math.max(1, Math.min(batchSize, 100))));

        // Mỗi vận đơn được xử lý độc lập, lỗi sẽ được thử lại ở vòng quét sau.
        for (var candidate : candidates) {
            cursor = candidate.getShipmentId();
            try {
                var result = syncService.sync(candidate.getOrderId(), candidate.getShipmentId());
                if (result.isReconciliationRequired() || result.getFailureReason() != null) {
                    log.warn("GHN sync requires review: shipmentId={}", cursor);
                }
            } catch (RuntimeException e) {
                log.warn("GHN sync failed: shipmentId={}, errorType={}", cursor, e.getClass().getSimpleName());
            }
        }
        if (candidates.size() < Math.max(1, Math.min(batchSize, 100))) cursor = null;
    }
}
