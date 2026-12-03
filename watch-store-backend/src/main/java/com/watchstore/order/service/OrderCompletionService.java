package com.watchstore.order.service;

import com.watchstore.order.dto.response.OrderActionResponse;
import com.watchstore.order.entity.Order;
import com.watchstore.order.enums.*;
import com.watchstore.order.repository.*;
import com.watchstore.payment.entity.Payment;
import com.watchstore.payment.enums.*;
import com.watchstore.payment.repository.PaymentRepository;
import com.watchstore.shipping.entity.Shipment;
import com.watchstore.shipping.enums.*;
import com.watchstore.shipping.repository.ShipmentRepository;
import com.watchstore.security.util.SecurityUtils;
import com.watchstore.user.entity.User;
import com.watchstore.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.time.*;
import java.util.*;

@Service
@RequiredArgsConstructor
public class OrderCompletionService {
    private static final String MANAGE = "hasRole('ADMIN') or (hasRole('STAFF') and hasAuthority('ORDER_MANAGE'))";
    private final OrderRepository orders;
    private final ShipmentRepository shipments;
    private final PaymentRepository payments;
    private final UserRepository users;
    private final OrderStatusService statusService;
    private final OrderItemRepository items;
    private final OrderItemSerialRepository assignments;

    @PreAuthorize("hasRole('CUSTOMER')")
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public OrderActionResponse completeCustomer(UUID id) {
        User actor = actor();
        Order order = lock(id);
        if (!Objects.equals(order.getUser().getId(), actor.getId())) throw notFound();
        return complete(order, actor, OrderStatusSource.CUSTOMER);
    }

    @PreAuthorize(MANAGE)
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public OrderActionResponse completeAdmin(UUID id) {
        User actor = actor();
        return complete(lock(id), actor, SecurityUtils.isAdmin() ? OrderStatusSource.ADMIN : OrderStatusSource.STAFF);
    }

    private OrderActionResponse complete(Order order, User actor, OrderStatusSource source) {
        if (order.getStatus() == OrderStatus.COMPLETED) {
            if (order.getCompletedAt() == null) throw conflict("Missing completion timestamp");
            return response(order);
        }
        Shipment shipment = deliveredShipment(order);
        if (order.getCompletedAt() != null || order.getPaymentStatus() != PaymentStatus.PAID)
            throw conflict("Order is not ready for completion");
        List<Payment> rows = payments.findAllByOrderIdForUpdate(order.getId());
        List<Payment> paid = rows.stream().filter(p -> p.getStatus() == PaymentStatus.PAID).toList();
        if (paid.size() != 1 || rows.stream().anyMatch(p -> p.getStatus() == PaymentStatus.REFUND_PENDING || p.getStatus() == PaymentStatus.PARTIALLY_REFUNDED || p.getStatus() == PaymentStatus.REFUNDED || p.getStatus() == PaymentStatus.PENDING))
            throw conflict("Payment requires reconciliation");
        validateAmount(order, paid.getFirst());
        if (paid.getFirst().getPaidAt() == null) throw conflict("Missing payment timestamp");
        // Kiểm tra tính nhất quán của thanh toán COD.
        if (order.getPaymentMethod() == PaymentMethod.COD) {
            Payment payment = paid.getFirst();
            if (shipment.getProvider() != ShippingProvider.GHN ||
                    shipment.getStatus() != ShipmentStatus.DELIVERED ||
                    !"delivered".equals(shipment.getProviderStatus()) ||
                    shipment.getTrackingCode() == null ||
                    shipment.getTrackingCode().isBlank() ||
                    shipment.getCodAmount() == null ||
                    shipment.getCodAmount().compareTo(order.getTotalAmount()) != 0 ||
                    payment.getStatus() != PaymentStatus.PAID ||
                    payment.getPaidAt() == null) {

                throw conflict("Invalid GHN COD payment state");
            }
        }
        var active = assignments.findActiveAssignmentsByOrderId(order.getId());
        var orderItems = items.findByOrder_IdOrderByIdAsc(order.getId());
        if (orderItems.isEmpty()) throw conflict("Missing order items");
        Set<Long> serialIds = new HashSet<>();
        for (var item : orderItems) {
            var assigned = active.stream().filter(a -> a.getOrderItem().getId().equals(item.getId())).toList();
            if (assigned.size() != item.getQuantity()) throw conflict("Invalid serial quantity");
            for (var a : assigned) {
                if (!serialIds.add(a.getSerialNumber().getId()) || a.getSerialNumber().getStatus() != com.watchstore.product.enums.SerialNumberStatus.SOLD || !Objects.equals(a.getVariantId(), item.getVariant().getId()) || !Objects.equals(a.getSerialNumber().getVariant().getId(), item.getVariant().getId()))
                    throw conflict("Invalid sold serial");
                if (item.getWarrantyDuration() != null && item.getWarrantyDuration() > 0 && (a.getWarrantyStartDate() == null || a.getWarrantyEndDate() == null))
                    throw conflict("Missing warranty activation");
            }
        }
        order.setCompletedAt(now());
        statusService.transition(order, OrderStatus.DELIVERED, OrderStatus.COMPLETED, source, actor, "Xác nhận hoàn thành đơn hàng");
        return response(order);
    }

    private Shipment deliveredShipment(Order order) {
        if ((order.getStatus() != OrderStatus.DELIVERED && order.getStatus() != OrderStatus.COMPLETED) || order.getDeliveredAt() == null || order.getShippedAt() == null || order.getCancelledAt() != null)
            throw conflict("Order has not been delivered");
        var active = shipments.findByOrder_IdOrderByCreatedAtDesc(order.getId()).stream().filter(s -> s.getStatus() != ShipmentStatus.CANCELLED && s.getStatus() != ShipmentStatus.CREATE_FAILED).toList();
        if (active.size() != 1) throw conflict("Invalid active shipment count");
        Shipment s = shipments.findByIdForUpdate(active.getFirst().getId()).orElseThrow(this::notFound);
        if (s.getProvider() != ShippingProvider.GHN || s.getStatus() != ShipmentStatus.DELIVERED || s.getPickedUpAt() == null || !Objects.equals(s.getDeliveredAt(), order.getDeliveredAt()) || s.getPendingOperation() != null || (s.getFailureReason() != null && !s.getFailureReason().isBlank()))
            throw conflict("Shipment requires reconciliation");
        return s;
    }
    private void validateAmount(Order order, Payment p) {
        if (p.getPaymentMethod() != order.getPaymentMethod() || p.getAmount().compareTo(order.getTotalAmount()) != 0 || !"VND".equals(p.getCurrency()) || p.getRefundedAmount().signum() != 0)
            throw conflict("Invalid payment amount or method");
    }
    private Order lock(UUID id) { return orders.findByIdForUpdate(id).orElseThrow(this::notFound); }
    private User actor() {
        String id = SecurityUtils.getCurrentUserId();
        if (id == null || id.isBlank()) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required");
        return users.findById(UUID.fromString(id)).orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found"));
    }
    private OrderActionResponse response(Order o) {
        orders.flush();
        return OrderActionResponse.builder().orderId(o.getId()).orderCode(o.getOrderCode()).status(o.getStatus()).paymentStatus(o.getPaymentStatus()).confirmedAt(o.getConfirmedAt()).deliveredAt(o.getDeliveredAt()).completedAt(o.getCompletedAt()).updatedAt(o.getUpdatedAt()).build();
    }
    private LocalDateTime now() { return LocalDateTime.now(ZoneId.of("Asia/Ho_Chi_Minh")); }
    private ResponseStatusException conflict(String message) { return new ResponseStatusException(HttpStatus.CONFLICT, message); }
    private ResponseStatusException notFound() { return new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found"); }
}
