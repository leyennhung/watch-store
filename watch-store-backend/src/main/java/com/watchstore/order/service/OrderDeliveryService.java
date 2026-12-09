package com.watchstore.order.service;

import com.watchstore.inventory.service.InventoryService;
import com.watchstore.order.entity.Order;
import com.watchstore.order.enums.*;
import com.watchstore.order.repository.OrderItemSerialRepository;
import com.watchstore.payment.entity.Payment;
import com.watchstore.payment.enums.PaymentMethod;
import com.watchstore.payment.enums.PaymentStatus;
import com.watchstore.payment.repository.PaymentRepository;
import com.watchstore.product.enums.WarrantyUnit;
import com.watchstore.shipping.entity.Shipment;
import com.watchstore.shipping.enums.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
import java.time.*;
import java.util.List;
import java.util.Objects;

@Service
@RequiredArgsConstructor
public class OrderDeliveryService {
    private final InventoryService inventoryService;
    private final OrderItemSerialRepository assignments;
    private final OrderStatusService orderStatusService;
    private final PaymentRepository paymentRepository;

    // Chỉ gọi sau khi đã khóa Order và Shipment, xử lý bàn giao trước.
    @Transactional(propagation = Propagation.MANDATORY)
    public void deliver(Order order, Shipment shipment) {
        if (!Objects.equals(shipment.getOrder().getId(), order.getId()) ||
                shipment.getProvider() != ShippingProvider.GHN ||
                shipment.getStatus() != ShipmentStatus.DELIVERED ||
                order.getShippedAt() == null || shipment.getPickedUpAt() == null ||
                order.getCancelledAt() != null || shipment.getCancelledAt() != null) {
            throw conflict("Invalid delivery evidence");
        }
        // Xử lý đồng bộ lại đơn hàng đã giao thành công.
        if (order.getStatus() == OrderStatus.DELIVERED || order.getStatus() == OrderStatus.COMPLETED) {
            if (order.getDeliveredAt() == null || !Objects.equals(order.getDeliveredAt(), shipment.getDeliveredAt())) {
                throw conflict("Inconsistent delivery timestamps");
            }

            // Hỗ trợ đơn DELIVERED từ phiên bản 4.6 trước đó.
            if (order.getStatus() == OrderStatus.DELIVERED) {
                confirmCodPayment(order, shipment, order.getDeliveredAt());}
            return;
        }
        if (order.getStatus() != OrderStatus.SHIPPING || order.getDeliveredAt() != null || order.getCompletedAt() != null)
            throw conflict("Invalid order delivery state");
        // Với SHIPPING, hàm này chỉ xác minh SALE và serial, không xuất thêm.
        inventoryService.deductReservedStock(order.getId(), null);
        LocalDateTime deliveredAt = shipment.getDeliveredAt() == null
                ? LocalDateTime.now(ZoneId.of("Asia/Ho_Chi_Minh")) : shipment.getDeliveredAt();
        if (deliveredAt.isBefore(order.getShippedAt()) || deliveredAt.isBefore(shipment.getPickedUpAt()))
            throw conflict("Delivery precedes handover");
        LocalDate start = deliveredAt.toLocalDate();
        for (var assignment : assignments.findActiveAssignmentsByOrderId(order.getId())) {
            var item = assignment.getOrderItem();
            Integer duration = item.getWarrantyDuration();
            WarrantyUnit unit = item.getWarrantyUnit();
            if (duration == null || duration == 0) {
                if (duration == null && unit != null) throw conflict("Invalid warranty snapshot");
                assignment.getSerialNumber().setWarrantyStartDate(null);
                assignment.getSerialNumber().setWarrantyEndDate(null);
                continue;
            }
            if (duration < 0 || unit == null) throw conflict("Invalid warranty snapshot");
            LocalDate end = switch (unit) { case MONTH -> start.plusMonths(duration); case YEAR -> start.plusYears(duration); };
            if (assignment.getWarrantyStartDate() != null || assignment.getWarrantyEndDate() != null) {
                if (!start.equals(assignment.getWarrantyStartDate()) || !end.equals(assignment.getWarrantyEndDate()))
                    throw conflict("Inconsistent warranty dates");
            }
            assignment.setWarrantyStartDate(start);
            assignment.setWarrantyEndDate(end);
            assignment.getSerialNumber().setWarrantyStartDate(start);
            assignment.getSerialNumber().setWarrantyEndDate(end);
        }
        // Ghi nhận thời điểm giao hàng thành công.
        shipment.setDeliveredAt(deliveredAt);
        order.setDeliveredAt(deliveredAt);

// Tự động xác nhận thanh toán COD.
        confirmCodPayment(order, shipment, deliveredAt);

// Chuyển trạng thái đơn hàng sang DELIVERED.
        orderStatusService.transition(
                order,
                OrderStatus.SHIPPING,
                OrderStatus.DELIVERED,
                OrderStatusSource.GHN,
                null,
                "GHN xác nhận giao hàng thành công"
        );
    }
    private ResponseStatusException conflict(String message) { return new ResponseStatusException(HttpStatus.CONFLICT, message); }

    // Xác nhận thanh toán COD khi GHN giao hàng thành công.
    private void confirmCodPayment(Order order, Shipment shipment, LocalDateTime deliveredAt) {

        // 1. Chỉ xử lý đơn hàng COD.
        if (order.getPaymentMethod() != PaymentMethod.COD) {
            return;
        }

        // 2. Kiểm tra căn cứ giao hàng từ GHN.
        if (shipment.getProvider() != ShippingProvider.GHN ||
                shipment.getStatus() != ShipmentStatus.DELIVERED ||
                !"delivered".equals(shipment.getProviderStatus()) ||
                shipment.getTrackingCode() == null ||
                shipment.getTrackingCode().isBlank()) {

            throw conflict("Invalid GHN delivery evidence");
        }

        // 3. Kiểm tra số tiền thu hộ.
        if (shipment.getCodAmount() == null ||
                shipment.getCodAmount().compareTo(order.getTotalAmount()) != 0) {

            throw conflict("Invalid shipment COD amount");
        }

        // 4. Khóa và lấy bản ghi thanh toán.
        List<Payment> payments = paymentRepository.findAllByOrderIdForUpdate(order.getId());

        if (payments.size() != 1) {
            throw conflict("Invalid COD payment count");
        }

        Payment payment = payments.getFirst();

        // 5. Kiểm tra thông tin thanh toán.
        if (payment.getPaymentMethod() != PaymentMethod.COD ||
                payment.getAmount().compareTo(order.getTotalAmount()) != 0 ||
                !"VND".equals(payment.getCurrency()) ||
                payment.getRefundedAmount().signum() != 0) {

            throw conflict("Invalid COD payment information");
        }

        // 6. Không xác nhận thanh toán lần nữa nếu đã PAID.
        if (payment.getStatus() == PaymentStatus.PAID &&
                order.getPaymentStatus() == PaymentStatus.PAID) {

            if (payment.getPaidAt() == null) {
                throw conflict("Missing COD payment timestamp");
            }

            return;
        }

        // 7. Chỉ xác nhận thanh toán đang UNPAID.
        if (payment.getStatus() != PaymentStatus.UNPAID ||
                order.getPaymentStatus() != PaymentStatus.UNPAID ||
                payment.getPaidAt() != null) {

            throw conflict("Invalid COD payment state");
        }

        // 8. GHN đã giao hàng, ghi nhận thanh toán COD.
        payment.setStatus(PaymentStatus.PAID);
        payment.setPaidAt(deliveredAt);

        order.setPaymentStatus(PaymentStatus.PAID);
    }
}
