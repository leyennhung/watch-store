package com.watchstore.order.service;

import com.watchstore.inventory.service.InventoryService;
import com.watchstore.order.dto.request.OrderCancelRequest;
import com.watchstore.order.dto.response.OrderActionResponse;
import com.watchstore.order.entity.Order;
import com.watchstore.order.enums.OrderStatus;
import com.watchstore.order.enums.OrderStatusSource;
import com.watchstore.order.repository.OrderRepository;
import com.watchstore.payment.entity.Payment;
import com.watchstore.payment.enums.PaymentMethod;
import com.watchstore.payment.enums.PaymentStatus;
import com.watchstore.payment.repository.PaymentRepository;
import com.watchstore.shipping.repository.ShipmentRepository;
import com.watchstore.security.util.SecurityUtils;
import com.watchstore.user.entity.User;
import com.watchstore.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import com.watchstore.payment.service.PaymentRefundTransactionService;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.List;
import java.util.Objects;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class OrderCancellationService {

    private static final ZoneId ZONE_ID = ZoneId.of("Asia/Ho_Chi_Minh");
    private final PaymentRefundTransactionService refundTransactions;
    private final OrderRepository orderRepository;
    private final PaymentRepository paymentRepository;
    private final ShipmentRepository shipmentRepository;
    private final UserRepository userRepository;
    private final InventoryService inventoryService;
    private final OrderStatusService orderStatusService;
    private final OrderTransitionPolicy transitionPolicy;

    // Customer hủy đơn hàng thuộc tài khoản của mình.
    @PreAuthorize("hasRole('CUSTOMER')")
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public OrderActionResponse cancelCustomerOrder(UUID orderId, OrderCancelRequest request) {
        User actor = getCurrentActor();
        return cancelOrder(orderId, request, actor, OrderStatusSource.CUSTOMER, true);
    }

    // Admin/Staff hủy đơn hàng chưa bàn giao vận chuyển.
    @PreAuthorize("hasRole('ADMIN') or (hasRole('STAFF') and hasAuthority('ORDER_MANAGE'))")
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public OrderActionResponse cancelAdminOrder(UUID orderId, OrderCancelRequest request) {
        User actor = getCurrentActor();
        OrderStatusSource source = SecurityUtils.isAdmin() ? OrderStatusSource.ADMIN : OrderStatusSource.STAFF;

        return cancelOrder(orderId, request, actor, source, false);
    }

    // Xử lý nghiệp vụ hủy đơn dùng chung.
    private OrderActionResponse cancelOrder(
            UUID orderId, OrderCancelRequest request,
            User actor, OrderStatusSource source, boolean customer) {

        // 1. Chuẩn hóa lý do và khóa đơn hàng.
        String reason = normalizeReason(request.getReason());

        Order order = orderRepository.findByIdForUpdate(orderId)
                .orElseThrow(() -> notFound("Order not found"));

        // 2. Kiểm tra quyền sở hữu.
        if (customer && !Objects.equals(order.getUser().getId(), actor.getId())) {
            throw notFound("Order not found");
        }

        // 3. Không hủy đơn và giải phóng kho lần thứ hai.
        if (order.getStatus() == OrderStatus.CANCELLED) {
            return toActionResponse(order);
        }

        // 4. Kiểm tra điều kiện hủy.
        OrderStatus oldStatus = order.getStatus();
        validateCancellationStatus(order, customer);
        transitionPolicy.validate(oldStatus, OrderStatus.CANCELLED);
        validateShipment(order);

        // 5. Xử lý thanh toán.
        List<Payment> payments = paymentRepository.findAllByOrderIdForUpdate(orderId);
        updateCancellationPayment(order, payments);

        // 6. Giải phóng tồn kho.
        inventoryService.releaseStock(orderId, actor, reason);

        // 7. Cập nhật trạng thái đơn hàng.
        order.setCancellationReason(reason);
        order.setCancelledAt(LocalDateTime.now(ZONE_ID));

        orderStatusService.transition(order, oldStatus, OrderStatus.CANCELLED,
                source, actor, reason);

        // 8. Tạo yêu cầu hoàn tiền nội bộ.
        for (Payment payment : payments) {
            if (payment.getStatus() == PaymentStatus.REFUND_PENDING) {
                refundTransactions.createPendingRefund(
                        payment.getTransactionRef(), actor.getId(), reason);
            }
        }

        orderRepository.flush();

        return toActionResponse(order);
    }

    // Kiểm tra trạng thái được phép hủy theo người thực hiện.
    private void validateCancellationStatus(Order order, boolean customer) {
        OrderStatus status = order.getStatus();

        if (status == OrderStatus.PENDING_PAYMENT ||
                status == OrderStatus.PENDING_CONFIRMATION) {
            return;
        }

        if (!customer && status == OrderStatus.CONFIRMED) {
            return;
        }

        throw conflict(customer
                ? "Customers can only cancel orders before confirmation"
                : "Order cannot be cancelled in its current status");
    }

    // Chặn hủy đơn khi có vận đơn đang hoạt động hoặc chưa đối soát.
    private void validateShipment(Order order) {
        if (order.getShippedAt() != null
                || order.getDeliveredAt() != null
                || order.getCompletedAt() != null
                || shipmentRepository.existsBlockingShipment(order.getId())) {

            throw conflict(
                    "Order has an active or unresolved shipment. "
                            + "Shipping cancellation is required first");
        }
    }

    // Xử lý thanh toán theo từng phương thức.
    private void updateCancellationPayment(Order order, List<Payment> payments) {

        if (payments.isEmpty()) {
            throw conflict("Order payment information is missing");
        }

        if (order.getPaymentMethod() == PaymentMethod.COD) {
            cancelCodPayment(order, payments);
            return;
        }

        if (order.getPaymentMethod() == PaymentMethod.VNPAY) {
            cancelVnpayPayment(order, payments);
            return;
        }

        throw conflict("Unsupported payment method");
    }

    // COD chưa thu tiền: hủy giao dịch, không phát sinh hoàn tiền.
    private void cancelCodPayment(Order order, List<Payment> payments) {

        if (order.getPaymentStatus() != PaymentStatus.UNPAID) {
            throw conflict("Only unpaid COD orders can be cancelled");
        }

        // Kiểm tra toàn bộ giao dịch trước khi cập nhật.
        for (Payment payment : payments) {
            if (payment.getPaymentMethod() != PaymentMethod.COD ||
                    (payment.getStatus() != PaymentStatus.UNPAID &&
                            payment.getStatus() != PaymentStatus.CANCELLED) ||
                    payment.getPaidAt() != null ||
                    hasRefundedAmount(payment)) {

                throw conflict("Invalid COD payment state");
            }
        }

        for (Payment payment : payments) {
            if (payment.getStatus() == PaymentStatus.UNPAID) {
                payment.setStatus(PaymentStatus.CANCELLED);
            }
        }

        order.setPaymentStatus(PaymentStatus.CANCELLED);
    }

    // VNPay đã thu tiền: ghi nhận nghĩa vụ hoàn tiền, chưa gọi API refund.
    private void cancelVnpayPayment(Order order, List<Payment> payments) {

        if (order.getPaymentStatus() != PaymentStatus.PAID || payments.size() != 1) {
            throw conflict("VNPay payment requires reconciliation before cancellation");
        }

        Payment payment = payments.get(0);

        if (payment.getPaymentMethod() != PaymentMethod.VNPAY ||
                payment.getStatus() != PaymentStatus.PAID ||
                payment.getPaidAt() == null ||
                !"00".equals(payment.getTransactionStatus()) ||
                payment.getProviderTransactionNo() == null ||
                !payment.getProviderTransactionNo().matches("[0-9]{1,15}") ||
                !"VND".equals(payment.getCurrency()) ||
                payment.getAmount() == null ||
                payment.getAmount().signum() <= 0 ||
                payment.getAmount().compareTo(order.getTotalAmount()) != 0 ||
                payment.getRefundedAmount() == null ||
                hasRefundedAmount(payment)) {

            throw conflict("Invalid VNPay payment state");
        }

        payment.setStatus(PaymentStatus.REFUND_PENDING);
        order.setPaymentStatus(PaymentStatus.REFUND_PENDING);
    }

    // Kiểm tra giao dịch đã phát sinh hoàn tiền hay chưa.
    private boolean hasRefundedAmount(Payment payment) {
        BigDecimal refunded = payment.getRefundedAmount();
        return refunded != null && refunded.signum() != 0;
    }

    // Lấy người thực hiện từ phiên đăng nhập.
    private User getCurrentActor() {
        String userId = SecurityUtils.getCurrentUserId();

        if (userId == null || userId.isBlank()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required");
        }

        return userRepository.findById(UUID.fromString(userId))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found"));
    }

    // Chuẩn hóa lý do hủy trước khi ghi xuống database.
    private String normalizeReason(String reason) {
        if (reason == null || reason.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Cancellation reason is required");
        }

        String normalized = reason.trim();

        if (normalized.length() > 255) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Cancellation reason must not exceed 255 characters");
        }

        return normalized;
    }

    // Ánh xạ kết quả hủy đơn.
    private OrderActionResponse toActionResponse(Order order) {
        return OrderActionResponse.builder()
                .orderId(order.getId())
                .orderCode(order.getOrderCode())
                .status(order.getStatus())
                .paymentStatus(order.getPaymentStatus())
                .confirmedAt(order.getConfirmedAt())
                .cancelledAt(order.getCancelledAt())
                .cancellationReason(order.getCancellationReason())
                .updatedAt(order.getUpdatedAt())
                .build();
    }

    private ResponseStatusException conflict(String message) {
        return new ResponseStatusException(HttpStatus.CONFLICT, message);
    }

    private ResponseStatusException notFound(String message) {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, message);
    }
}