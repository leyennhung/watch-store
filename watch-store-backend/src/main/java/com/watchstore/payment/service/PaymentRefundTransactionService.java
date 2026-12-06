package com.watchstore.payment.service;

import com.watchstore.order.entity.Order;
import com.watchstore.order.repository.OrderRepository;
import com.watchstore.payment.dto.response.PaymentRefundResponse;
import com.watchstore.payment.entity.Payment;
import com.watchstore.payment.entity.PaymentRefund;
import com.watchstore.payment.enums.PaymentMethod;
import com.watchstore.payment.enums.PaymentRefundStatus;
import com.watchstore.payment.enums.PaymentStatus;
import com.watchstore.payment.integration.vnpay.VnpayDateUtils;
import com.watchstore.payment.repository.PaymentRefundRepository;
import com.watchstore.payment.repository.PaymentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PaymentRefundTransactionService {

    private final OrderRepository orderRepository;
    private final PaymentRepository paymentRepository;
    private final PaymentRefundRepository refundRepository;

    @Transactional
    public PaymentRefund createRefund(
            String transactionRef, String requestId, UUID requestedBy
    ) {
        lockOrder(transactionRef);

        Payment payment = paymentRepository
                .findByTransactionRefForUpdate(transactionRef)
                .orElseThrow(this::paymentNotFound);

        var existingRefund = refundRepository.findByPaymentId(payment.getId());
        if (existingRefund.isPresent()) {
            return existingRefund.get();
        }

        if (payment.getPaymentMethod() != PaymentMethod.VNPAY
                || payment.getStatus() != PaymentStatus.REFUND_PENDING
                || payment.getPaidAt() == null
                || !"00".equals(payment.getTransactionStatus())
                || !"VND".equals(payment.getCurrency())
                || payment.getAmount().signum() <= 0
                || payment.getRefundedAmount().signum() != 0
                || payment.getProviderTransactionNo() == null
                || !payment.getProviderTransactionNo().matches("[0-9]{1,15}")) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Payment is not eligible for a full VNPay refund");
        }

        return refundRepository.save(new PaymentRefund(
                requestId,
                payment.getId(),
                requestedBy,
                payment.getAmount(),
                VnpayDateUtils.now()
        ));
    }

    @Transactional
    public PaymentRefundResponse finishRefund(
            String transactionRef,
            String requestId,
            PaymentRefundStatus status,
            String responseCode,
            String transactionStatus,
            String providerRefundNo
    ) {
        Order order = lockOrder(transactionRef);
        Payment payment = paymentRepository
                .findByTransactionRefForUpdate(transactionRef)
                .orElseThrow(this::paymentNotFound);

        PaymentRefund refund = refundRepository.findByPaymentId(payment.getId())
                .filter(value -> requestId.equals(value.getRequestId()))
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Refund request not found"));

        if (refund.getStatus() != PaymentRefundStatus.SUBMITTING) {
            return toResponse(transactionRef, refund);
        }

        var now = VnpayDateUtils.now();
        refund.recordResult(status, responseCode, transactionStatus, providerRefundNo, now);

        if (status == PaymentRefundStatus.SUCCEEDED) {
            payment.setRefundedAmount(refund.getAmount());
            payment.setRefundedAt(now);
            payment.setStatus(PaymentStatus.REFUNDED);

            updateOrderPaymentStatus(order);
        }

        return toResponse(transactionRef, refund);
    }

    private void updateOrderPaymentStatus(Order order) {
        if (order.getPaymentStatus() != PaymentStatus.REFUND_PENDING) {
            return;
        }

        long paidAttempts = paymentRepository.findAllByOrderIdForUpdate(order.getId())
                .stream()
                .filter(payment -> payment.getPaidAt() != null)
                .count();

        if (paidAttempts == 1) {
            order.setPaymentStatus(PaymentStatus.REFUNDED);
        }
    }

    private Order lockOrder(String transactionRef) {
        UUID orderId = paymentRepository.findOrderIdByTransactionRef(transactionRef)
                .orElseThrow(this::paymentNotFound);

        return orderRepository.findByIdForUpdate(orderId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Order not found"));
    }

    PaymentRefundResponse toResponse(String transactionRef, PaymentRefund refund) {
        return PaymentRefundResponse.builder()
                .requestId(refund.getRequestId())
                .transactionRef(transactionRef)
                .amount(refund.getAmount())
                .status(refund.getStatus())
                .providerResponseCode(refund.getProviderResponseCode())
                .providerTransactionStatus(refund.getProviderTransactionStatus())
                .providerRefundNo(refund.getProviderRefundNo())
                .updatedAt(refund.getUpdatedAt())
                .build();
    }

    private ResponseStatusException paymentNotFound() {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, "Payment not found");
    }
}