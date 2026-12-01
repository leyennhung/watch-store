package com.watchstore.payment.service;
// Điều phối nghiệp vụ thanh toán
import com.watchstore.order.entity.Order;
import com.watchstore.order.enums.OrderStatus;
import com.watchstore.order.repository.OrderRepository;
import com.watchstore.payment.dto.response.PaymentResponse;
import com.watchstore.payment.entity.Payment;
import com.watchstore.payment.enums.PaymentMethod;
import com.watchstore.payment.enums.PaymentStatus;
import com.watchstore.payment.integration.vnpay.VnpayPaymentProvider;
import com.watchstore.payment.repository.PaymentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PaymentService {

    private static final ZoneId ZONE_ID = ZoneId.of("Asia/Ho_Chi_Minh");

    private final OrderRepository orderRepository;
    private final PaymentRepository paymentRepository;
    private final VnpayPaymentProvider vnpayProvider;

    // Kiểm tra cấu hình trước khi tạo đơn VNPay.
    public void validateConfiguration() {
        vnpayProvider.validateConfig();
    }

    // Lấy URL của giao dịch VNPay hiện tại.
    @Transactional(readOnly = true)
    public PaymentResponse getPaymentUrl(UUID userId, UUID orderId, String ipAddress) {
        Order order = getOwnedOrder(userId, orderId);
        if (order.getPaymentMethod() != PaymentMethod.VNPAY
                || order.getStatus() != OrderStatus.PENDING_PAYMENT) {
            throw conflict("Order cannot be paid");
        }

        if (order.getExpiresAt() == null || !order.getExpiresAt().isAfter(LocalDateTime.now(ZONE_ID))) {
            throw conflict("Order payment has expired");
        }

        Payment payment = paymentRepository
                .findFirstByOrder_IdAndStatusOrderByCreatedAtDesc(orderId, PaymentStatus.PENDING)
                .orElseThrow(() -> conflict("No pending payment available"));

        String paymentUrl = vnpayProvider.createPaymentUrl(payment, ipAddress);
        return toResponse(payment, paymentUrl);
    }

    // Lấy trạng thái thanh toán của đơn hàng thuộc khách hàng.
    @Transactional(readOnly = true)
    public PaymentResponse getPaymentStatus(UUID userId, UUID orderId) {
        getOwnedOrder(userId, orderId);
        Payment payment = paymentRepository
                .findByOrder_IdOrderByCreatedAtDesc(orderId)
                .stream()
                .findFirst()
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Payment not found"));

        return toResponse(payment, null);
    }

    private Order getOwnedOrder(UUID userId, UUID orderId) {
        return orderRepository.findByIdAndUser_Id(orderId, userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Order not found"));
    }

    private PaymentResponse toResponse(Payment payment, String paymentUrl) {

        return PaymentResponse.builder()
                .paymentId(payment.getId())
                .orderId(payment.getOrder().getId())
                .paymentMethod(payment.getPaymentMethod())
                .status(payment.getStatus())
                .transactionRef(payment.getTransactionRef())
                .amount(payment.getAmount())
                .currency(payment.getCurrency())
                .paymentUrl(paymentUrl)
                .expiresAt(payment.getExpiresAt())
                .paidAt(payment.getPaidAt())
                .build();
    }

    private ResponseStatusException conflict(String message) {
        return new ResponseStatusException(
                HttpStatus.CONFLICT, message);
    }
}
