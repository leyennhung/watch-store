package com.watchstore.shipping.ghn.mapper;

import com.watchstore.shipping.enums.ShipmentStatus;
import org.springframework.stereotype.Component;

import java.util.Locale;
import java.util.Optional;

@Component
public class GhnShipmentStatusMapper {

    // Chuyển trạng thái GHN thành trạng thái nội bộ.
    public Optional<ShipmentStatus> map(String providerStatus) {
        if (providerStatus == null || providerStatus.isBlank()) {
            return Optional.empty();
        }

        return Optional.ofNullable(switch (providerStatus.trim().toLowerCase(Locale.ROOT)) {
            case "ready_to_pick" -> ShipmentStatus.CREATED;
            case "picking", "money_collect_picking" -> ShipmentStatus.PICKING_UP;
            case "picked" -> ShipmentStatus.PICKED_UP;
            case "storing", "transporting", "sorting" -> ShipmentStatus.IN_TRANSIT;
            case "delivering", "money_collect_delivering" -> ShipmentStatus.DELIVERING;
            case "delivered" -> ShipmentStatus.DELIVERED;
            case "delivery_fail" -> ShipmentStatus.DELIVERY_FAILED;
            case "waiting_to_return", "return", "return_transporting",
                 "return_sorting", "returning", "return_fail" -> ShipmentStatus.RETURNING;
            case "returned" -> ShipmentStatus.RETURNED;
            case "cancel" -> ShipmentStatus.CANCELLED;
            default -> null;
        });
    }
}