package com.watchstore.order.service;

import com.watchstore.order.dto.request.OrderReturnReceiveRequest;
import com.watchstore.order.dto.response.OrderActionResponse;
import com.watchstore.order.entity.Order;
import com.watchstore.order.enums.*;
import com.watchstore.order.repository.*;
import com.watchstore.inventory.service.InventoryService;
import com.watchstore.payment.enums.*;
import com.watchstore.payment.repository.PaymentRepository;
import com.watchstore.shipping.entity.Shipment;
import com.watchstore.shipping.enums.*;
import com.watchstore.shipping.repository.ShipmentRepository;
import com.watchstore.security.util.SecurityUtils;
import com.watchstore.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
import java.time.*;
import java.util.*;

@Service
@RequiredArgsConstructor
public class OrderReturnService {
    private final OrderRepository orders;
    private final OrderItemRepository items;
    private final OrderItemSerialRepository assignments;
    private final ShipmentRepository shipments;
    private final PaymentRepository payments;
    private final UserRepository users;
    private final InventoryService inventory;
    private final OrderStatusService statusService;

    // GHN chỉ xác nhận vận chuyển hoàn, không xác nhận chất lượng hàng.
    @Transactional(propagation = Propagation.MANDATORY)
    public void syncReturn(Order order, Shipment shipment) {
        if (shipment.getProvider() != ShippingProvider.GHN || !Objects.equals(shipment.getOrder().getId(), order.getId()) || order.getShippedAt() == null || shipment.getPickedUpAt() == null || order.getCancelledAt() != null || order.getCompletedAt() != null) throw conflict("Invalid return evidence");
        if (shipment.getStatus() != ShipmentStatus.RETURNING && shipment.getStatus() != ShipmentStatus.RETURNED) throw conflict("Invalid return shipment status");
        if (order.getStatus() == OrderStatus.SHIPPING || order.getStatus() == OrderStatus.DELIVERED) {
            statusService.transition(order, order.getStatus(), OrderStatus.RETURNING, OrderStatusSource.GHN, null, "GHN ghi nhận hoàn hàng");
        } else if (order.getStatus() != OrderStatus.RETURNING && order.getStatus() != OrderStatus.RETURNED) throw conflict("Invalid order return state");
        if (shipment.getStatus() == ShipmentStatus.RETURNED && shipment.getReturnedAt() == null) shipment.setReturnedAt(now());
    }

    // Kiểm nhận toàn bộ serial trong một transaction; không thực hiện chuyển tiền.
    @PreAuthorize("hasRole('ADMIN') or (hasRole('STAFF') and hasAuthority('ORDER_MANAGE'))")
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public OrderActionResponse receive(UUID id, OrderReturnReceiveRequest request) {
        var actor = users.findById(UUID.fromString(SecurityUtils.getCurrentUserId())).orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
        Order order = orders.findByIdForUpdate(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found"));
        Map<Long, ReturnDisposition> dispositions = new TreeMap<>();
        for (var line : request.getSerials()) if (dispositions.putIfAbsent(line.getSerialId(), line.getDisposition()) != null) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Duplicate serial");
        // Request lặp lại chỉ thành công nếu kết quả kiểm nhận giống lịch sử.
        if (order.getStatus() == OrderStatus.RETURNED) {
            Map<Long, ReturnDisposition> previous = new TreeMap<>();
            for (var a : assignments.findByOrderItem_Order_Id(id)) if (a.getReturnDisposition() != null) previous.put(a.getSerialNumber().getId(), a.getReturnDisposition());
            if (!previous.equals(dispositions)) throw conflict("Return already inspected with different results");
            return response(order);
        }
        if (order.getStatus() != OrderStatus.RETURNING || order.getCompletedAt() != null) throw conflict("Order is not returning");
        var active = shipments.findByOrder_IdOrderByCreatedAtDesc(id).stream().filter(s -> s.getStatus() != ShipmentStatus.CANCELLED && s.getStatus() != ShipmentStatus.CREATE_FAILED).toList();
        if (active.size() != 1) throw conflict("Invalid active shipment count");
        var shipment = shipments.findByIdForUpdate(active.getFirst().getId()).orElseThrow(() -> conflict("Shipment missing"));
        if (shipment.getProvider() != ShippingProvider.GHN || shipment.getStatus() != ShipmentStatus.RETURNED || !"returned".equals(shipment.getProviderStatus()) || shipment.getReturnedAt() == null || shipment.getPickedUpAt() == null || shipment.getPendingOperation() != null || (shipment.getFailureReason() != null && !shipment.getFailureReason().isBlank())) throw conflict("GHN return requires reconciliation");
        var rows = assignments.findActiveAssignmentsByOrderId(id);
        var orderItems = items.findByOrder_IdOrderByIdAsc(id);
        if (orderItems.isEmpty() || rows.size() != dispositions.size()) throw conflict("Full return requires all serials");
        for (var item : orderItems) if (rows.stream().filter(a -> a.getOrderItem().getId().equals(item.getId())).count() != item.getQuantity()) throw conflict("Invalid serial quantity");
        // Khóa thanh toán và kiểm tra trước khi cập nhật kho.
        var ps = payments.findAllByOrderIdForUpdate(id);
        if (ps.size() != 1) throw conflict("Payment requires reconciliation");
        var p = ps.getFirst();
        if (p.getPaymentMethod() != order.getPaymentMethod() || p.getStatus() != order.getPaymentStatus() || p.getAmount().compareTo(order.getTotalAmount()) != 0 || !"VND".equals(p.getCurrency()) || p.getRefundedAmount().signum() != 0) throw conflict("Invalid payment information");
        PaymentStatus next;
        if (p.getStatus() == PaymentStatus.UNPAID && p.getPaymentMethod() == PaymentMethod.COD && p.getPaidAt() == null) next = PaymentStatus.CANCELLED;
        else if (p.getStatus() == PaymentStatus.PAID && p.getPaidAt() != null) next = PaymentStatus.REFUND_PENDING;
        else throw conflict("Payment requires reconciliation");
        inventory.returnStock(id, dispositions, actor, request.getReason());
        p.setStatus(next);
        order.setPaymentStatus(next);
        statusService.transition(order, OrderStatus.RETURNING, OrderStatus.RETURNED, SecurityUtils.isAdmin() ? OrderStatusSource.ADMIN : OrderStatusSource.STAFF, actor, "Đã kiểm nhận toàn bộ hàng hoàn");
        return response(order);
    }
    private OrderActionResponse response(Order o) {
        orders.flush();
        return OrderActionResponse.builder().orderId(o.getId()).orderCode(o.getOrderCode()).status(o.getStatus()).paymentStatus(o.getPaymentStatus()).confirmedAt(o.getConfirmedAt()).deliveredAt(o.getDeliveredAt()).completedAt(o.getCompletedAt()).updatedAt(o.getUpdatedAt()).build();
    }
    private LocalDateTime now() { return LocalDateTime.now(ZoneId.of("Asia/Ho_Chi_Minh")); }
    private ResponseStatusException conflict(String message) { return new ResponseStatusException(HttpStatus.CONFLICT, message); }
}
