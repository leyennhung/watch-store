package com.watchstore.order.service;

import com.watchstore.inventory.service.InventoryService;
import com.watchstore.order.entity.Order;
import com.watchstore.order.enums.OrderStatus;
import com.watchstore.order.enums.OrderStatusSource;
import com.watchstore.shipping.entity.Shipment;
import com.watchstore.shipping.enums.ShipmentStatus;
import com.watchstore.shipping.service.ShipmentHandoverPolicy;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.time.ZoneId;

@Service
@RequiredArgsConstructor
public class OrderHandoverService {

    private static final ZoneId ZONE = ZoneId.of("Asia/Ho_Chi_Minh");

    private final InventoryService inventoryService;
    private final OrderStatusService orderStatusService;
    private final ShipmentHandoverPolicy shipmentHandoverPolicy;

    // Ghi nhận bàn giao và xuất kho trong cùng transaction đồng bộ vận đơn.
    @Transactional(propagation = Propagation.MANDATORY)
    public void applyHandover(Order order, Shipment shipment, ShipmentStatus target) {

        // 1. Bỏ qua trạng thái chưa bàn giao và kiểm tra điều kiện nghiệp vụ.
        if (!shipmentHandoverPolicy.hasHandoverEvidence(target)) return;
        shipmentHandoverPolicy.validateHandover(order, shipment, target);

        // 2. Không xuất kho lại nếu đơn hàng đã được bàn giao.
        if (order.getStatus() == OrderStatus.SHIPPING) {
            if (order.getShippedAt() == null || shipment.getPickedUpAt() == null) {
                throw conflict("Inconsistent order handover data");
            }
            return;
        }

        if (order.getShippedAt() != null) {
            throw conflict("Order already has handover timestamp");
        }

        // 3. Xuất kho, chuyển serial sang SOLD và ghi giao dịch SALE.
        inventoryService.deductReservedStock(order.getId(), null);

        // 4. Ghi nhận thời điểm bàn giao.
        if (shipment.getPickedUpAt() == null) {
            shipment.setPickedUpAt(LocalDateTime.now(ZONE));
        }
        order.setShippedAt(shipment.getPickedUpAt());

        // 5. Chuyển trạng thái đơn hàng và ghi lịch sử từ GHN.
        orderStatusService.transition(order, OrderStatus.CONFIRMED, OrderStatus.SHIPPING,
                OrderStatusSource.GHN, null, "GHN xác nhận đã nhận hàng");
    }

    private ResponseStatusException conflict(String message) {
        return new ResponseStatusException(HttpStatus.CONFLICT, message);
    }
}