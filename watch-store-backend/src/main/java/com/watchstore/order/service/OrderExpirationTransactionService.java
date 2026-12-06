package com.watchstore.order.service;

import com.watchstore.inventory.service.InventoryService;
import com.watchstore.order.enums.*;
import com.watchstore.order.repository.OrderRepository;
import com.watchstore.payment.enums.*;
import com.watchstore.payment.repository.PaymentRepository;
import com.watchstore.shipping.repository.ShipmentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.*;
import java.time.*;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class OrderExpirationTransactionService {
    private final OrderRepository orders;
    private final PaymentRepository payments;
    private final ShipmentRepository shipments;
    private final InventoryService inventory;
    private final OrderStatusService history;

    // Khóa Order trước Payment và kiểm tra lại sau khi gọi VNPay.
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public boolean expireVerified(UUID orderId, UUID paymentId, LocalDateTime checkedAt) {
        var order = orders.findByIdForUpdate(orderId).orElseThrow();
        if (order.getStatus() != OrderStatus.PENDING_PAYMENT ||
                order.getPaymentMethod() != PaymentMethod.VNPAY ||
                order.getExpiresAt() == null || order.getExpiresAt().isAfter(checkedAt) ||
                order.getPaymentStatus() != PaymentStatus.FAILED ||
                order.getShippedAt() != null || order.getDeliveredAt() != null ||
                order.getCompletedAt() != null || shipments.existsBlockingShipment(orderId)) return false;
        var attempts = payments.findAllByOrderIdForUpdate(orderId);
        if (attempts.size() != 1) return false;
        var payment = attempts.get(0);
        if (!paymentId.equals(payment.getId()) || payment.getStatus() != PaymentStatus.FAILED ||
                payment.getPaymentMethod() != PaymentMethod.VNPAY || payment.getPaidAt() != null ||
                payment.getRefundedAmount().signum() != 0 || !"VND".equals(payment.getCurrency()) ||
                payment.getAmount().compareTo(order.getTotalAmount()) != 0 ||
                payment.getExpiresAt() == null || payment.getExpiresAt().isAfter(checkedAt) ||
                !"02".equals(payment.getTransactionStatus()) || !"00".equals(payment.getQueryResponseCode()) ||
                !"QUERYDR".equals(payment.getConfirmationSource()) ||
                payment.getLastReconciledAt() == null ||
                payment.getLastReconciledAt().isBefore(checkedAt.withNano(0))) return false;
        String reason = "Payment expired after verified VNPay failure";
        inventory.releaseStock(orderId, null, reason);
        payment.setStatus(PaymentStatus.EXPIRED);
        order.setPaymentStatus(PaymentStatus.EXPIRED);
        history.transition(order, OrderStatus.PENDING_PAYMENT, OrderStatus.EXPIRED,
                OrderStatusSource.SYSTEM, null, reason);
        return true;
    }
}
