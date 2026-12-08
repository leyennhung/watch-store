package com.watchstore.order.service;

import com.watchstore.order.dto.request.OrderReturnReceiveRequest;
import com.watchstore.order.dto.response.OrderActionResponse;
import com.watchstore.order.entity.Order;
import com.watchstore.order.entity.OrderReturnRequest;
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
    private final OrderReturnRequestRepository returnRequests;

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
    public OrderActionResponse receive(UUID orderId, OrderReturnReceiveRequest input) {
        return receiveReturn(orderId, input, false);
    }

    @PreAuthorize("hasRole('ADMIN') or (hasRole('STAFF') and hasAuthority('ORDER_MANAGE'))")
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public OrderActionResponse receiveCustomerReturn(
            UUID orderId, OrderReturnReceiveRequest input
    ) {
        return receiveReturn(orderId, input, true);
    }

    private OrderActionResponse receiveReturn(
            UUID orderId, OrderReturnReceiveRequest input, boolean customerReturn
    ) {
        var actor = users.findById(UUID.fromString(SecurityUtils.getCurrentUserId()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
        Order order = orders.findByIdForUpdate(orderId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Order not found"));

        Map<Long, ReturnDisposition> dispositions = new TreeMap<>();
        for (var line : input.getSerials()) {
            if (dispositions.putIfAbsent(line.getSerialId(), line.getDisposition()) != null) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Duplicate serial");
            }
        }

        var existing = returnRequests.findById(orderId);
        OrderReturnRequest customerRequest = existing.orElse(null);
        boolean receivedThroughCustomer = customerRequest != null
                && customerRequest.getStatus() == OrderReturnRequestStatus.RECEIVED;

        // Request lặp lại chỉ được đọc kết quả, với cùng nguồn và cùng kết quả serial.
        if (order.getStatus() == OrderStatus.RETURNED) {
            if (customerReturn != receivedThroughCustomer) {
                throw conflict("Order was received through another return flow");
            }

            Map<Long, ReturnDisposition> previous = new TreeMap<>();
            for (var assignment : assignments.findByOrderItem_Order_Id(orderId)) {
                if (assignment.getReturnDisposition() != null) {
                    previous.put(assignment.getSerialNumber().getId(),
                            assignment.getReturnDisposition());
                }
            }
            if (!previous.equals(dispositions)) {
                throw conflict("Return already inspected with different results");
            }
            return response(order);
        }

        var source = SecurityUtils.isAdmin()
                ? OrderStatusSource.ADMIN : OrderStatusSource.STAFF;

        if (customerReturn) {
            if (customerRequest == null
                    || customerRequest.getStatus() != OrderReturnRequestStatus.APPROVED) {
                throw conflict("Customer return must be approved before receiving");
            }
            if (order.getStatus() != OrderStatus.RETURNING
                    || customerRequest.getReturnTrackingCode() == null
                    || customerRequest.getReturnShippingStatus() != ShipmentStatus.DELIVERED) {
                throw conflict("GHN return waybill must be delivered to the warehouse");
            }
        } else {
            validateGhnReturn(order);
        }

        inspectAndRestock(order, dispositions, actor, input.getReason());

        if (customerReturn) {
            customerRequest.setStatus(OrderReturnRequestStatus.RECEIVED);
            customerRequest.setReceivedAt(now());
        } else if (customerRequest != null
                && (customerRequest.getStatus() == OrderReturnRequestStatus.REQUESTED
                || customerRequest.getStatus() == OrderReturnRequestStatus.APPROVED)) {
            // Đóng yêu cầu đang mở nếu đơn đã được kiểm nhận qua GHN.
            customerRequest.setStatus(OrderReturnRequestStatus.REJECTED);
            customerRequest.setReviewNote("Đơn đã được kiểm nhận qua luồng hàng GHN trả về.");
            customerRequest.setReviewedBy(actor.getId());
            customerRequest.setReviewedAt(now());
        }

        statusService.transition(order, OrderStatus.RETURNING, OrderStatus.RETURNED,
                source, actor, "Đã kiểm nhận toàn bộ hàng hoàn");
        return response(order);
    }

    private void validateGhnReturn(Order order) {
        if (order.getStatus() != OrderStatus.RETURNING || order.getCompletedAt() != null) {
            throw conflict("Order is not returning through GHN");
        }

        var active = shipments.findByOrder_IdOrderByCreatedAtDesc(order.getId()).stream()
                .filter(shipment -> shipment.getStatus() != ShipmentStatus.CANCELLED
                        && shipment.getStatus() != ShipmentStatus.CREATE_FAILED)
                .toList();

        if (active.size() != 1) {
            throw conflict("Invalid active shipment count");
        }

        var shipment = shipments.findByIdForUpdate(active.getFirst().getId())
                .orElseThrow(() -> conflict("Shipment missing"));

        if (shipment.getProvider() != ShippingProvider.GHN
                || shipment.getStatus() != ShipmentStatus.RETURNED
                || !"returned".equals(shipment.getProviderStatus())
                || shipment.getReturnedAt() == null
                || shipment.getPickedUpAt() == null
                || shipment.getPendingOperation() != null
                || (shipment.getFailureReason() != null
                && !shipment.getFailureReason().isBlank())) {
            throw conflict("GHN return requires reconciliation");
        }
    }

    private void inspectAndRestock(
            Order order,
            Map<Long, ReturnDisposition> dispositions,
            com.watchstore.user.entity.User actor,
            String reason
    ) {
        UUID orderId = order.getId();
        var rows = assignments.findActiveAssignmentsByOrderId(orderId);
        var orderItems = items.findByOrder_IdOrderByIdAsc(orderId);

        if (orderItems.isEmpty() || rows.size() != dispositions.size()) {
            throw conflict("Full return requires all serials");
        }

        for (var item : orderItems) {
            long count = rows.stream()
                    .filter(row -> row.getOrderItem().getId().equals(item.getId()))
                    .count();
            if (count != item.getQuantity()) {
                throw conflict("Invalid serial quantity");
            }
        }

        var attempts = payments.findAllByOrderIdForUpdate(orderId);
        if (attempts.size() != 1) {
            throw conflict("Payment requires reconciliation");
        }
        var payment = attempts.getFirst();

        if (payment.getPaymentMethod() != order.getPaymentMethod()
                || payment.getStatus() != order.getPaymentStatus()
                || payment.getAmount().compareTo(order.getTotalAmount()) != 0
                || !"VND".equals(payment.getCurrency())
                || payment.getRefundedAmount().signum() != 0) {
            throw conflict("Invalid payment information");
        }

        PaymentStatus next;
        if (payment.getPaymentMethod() == PaymentMethod.COD
                && payment.getStatus() == PaymentStatus.UNPAID
                && payment.getPaidAt() == null) {
            next = PaymentStatus.CANCELLED;
        } else if (payment.getStatus() == PaymentStatus.PAID && payment.getPaidAt() != null) {
            next = PaymentStatus.REFUND_PENDING;
        } else {
            throw conflict("Payment requires reconciliation");
        }

        // Tồn kho, hồ sơ trả, trạng thái đơn và thanh toán commit cùng nhau.
        inventory.returnStock(orderId, dispositions, actor, reason);
        payment.setStatus(next);
        order.setPaymentStatus(next);
    }
    private OrderActionResponse response(Order o) {
        orders.flush();
        return OrderActionResponse.builder().orderId(o.getId()).orderCode(o.getOrderCode()).status(o.getStatus()).paymentStatus(o.getPaymentStatus()).confirmedAt(o.getConfirmedAt()).deliveredAt(o.getDeliveredAt()).completedAt(o.getCompletedAt()).updatedAt(o.getUpdatedAt()).build();
    }
    private LocalDateTime now() { return LocalDateTime.now(ZoneId.of("Asia/Ho_Chi_Minh")); }
    private ResponseStatusException conflict(String message) { return new ResponseStatusException(HttpStatus.CONFLICT, message); }
}
