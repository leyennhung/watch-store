package com.watchstore.shipping.service;

import com.watchstore.order.entity.Order;
import com.watchstore.order.enums.OrderStatus;
import com.watchstore.shipping.entity.Shipment;
import com.watchstore.shipping.enums.ShipmentStatus;
import com.watchstore.shipping.enums.ShippingProvider;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

import java.util.Objects;

@Component
public class ShipmentHandoverPolicy {

    // Kiểm tra trạng thái GHN có xác nhận hàng đã được bàn giao.
    public boolean hasHandoverEvidence(ShipmentStatus status) {
        return status != null && status.isAfterPickup();
    }

    // Kiểm tra vận đơn và đơn hàng đủ điều kiện ghi nhận bàn giao.
    public void validateHandover(Order order, Shipment shipment, ShipmentStatus target) {

        // 1. Kiểm tra vận đơn thuộc đúng đơn hàng và nhà vận chuyển.
        if (!Objects.equals(shipment.getOrder().getId(), order.getId())) {
            throw conflict("Shipment does not belong to order");
        }

        if (shipment.getProvider() != ShippingProvider.GHN) {
            throw conflict("Unsupported shipping provider");
        }

        // 2. Chỉ ghi nhận bàn giao khi có trạng thái hợp lệ từ GHN.
        if (!hasHandoverEvidence(target)) {
            throw conflict("Shipment has not been picked up");
        }

        if (shipment.getTrackingCode() == null || shipment.getTrackingCode().isBlank()) {
            throw conflict("Shipment tracking code is required");
        }

        // 3. Không ghi nhận bàn giao đối với vận đơn đã hủy hoặc tạo thất bại.
        if (!shipment.getStatus().isBlocking() || shipment.getCancelledAt() != null) {
            throw conflict("Shipment is no longer active");
        }

        // 4. Chỉ xử lý đơn đang chuẩn bị hoặc đang vận chuyển.
        if (order.getStatus() != OrderStatus.CONFIRMED &&
                order.getStatus() != OrderStatus.SHIPPING) {
            throw conflict("Invalid order status for handover: " + order.getStatus());
        }

        // 5. Không bàn giao đơn đã hủy hoặc hoàn tất.
        if (order.getCancelledAt() != null || order.getCompletedAt() != null ||
                order.getDeliveredAt() != null) {
            throw conflict("Order has already ended");
        }
    }

    // Tạo lỗi xung đột nghiệp vụ.
    private ResponseStatusException conflict(String message) {
        return new ResponseStatusException(HttpStatus.CONFLICT, message);
    }
}