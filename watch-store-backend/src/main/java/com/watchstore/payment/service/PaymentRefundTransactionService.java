package com.watchstore.payment.service;

import com.watchstore.order.entity.Order;
import com.watchstore.order.enums.OrderStatus;
import com.watchstore.order.repository.OrderRepository;
import com.watchstore.payment.dto.response.PaymentRefundResponse;
import com.watchstore.payment.dto.response.RefundSubmission;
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

import java.time.LocalDateTime;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PaymentRefundTransactionService {

    private static final String RECOVERY_MESSAGE =
            "REFUND_RESULT_REQUIRES_RECONCILIATION";

    private final OrderRepository orderRepository;
    private final PaymentRepository paymentRepository;
    private final PaymentRefundRepository refundRepository;

    @Transactional
    public PaymentRefund createPendingRefund(
            String transactionRef, UUID requestedBy, String reason) {

        Order order = lockOrder(transactionRef);
        Payment payment = lockPayment(transactionRef);

        return refundRepository.findByPaymentId(payment.getId())
                .orElseGet(() -> createRefund(order, payment, requestedBy, reason));
    }

    @Transactional
    public RefundSubmission prepareRefund(
            String transactionRef, UUID processedBy, boolean configurationReady) {

        Order order = lockOrder(transactionRef);
        Payment payment = lockPayment(transactionRef);

        PaymentRefund refund = refundRepository.findByPaymentId(payment.getId())
                .orElseGet(() -> createRefund(
                        order, payment, processedBy, order.getCancellationReason()));

        // Idempotency: không gửi lại refund đã được tiếp nhận.
        if (refund.getStatus() != PaymentRefundStatus.PENDING) {
            return RefundSubmission.builder()
                    .requestId(refund.getRequestId())
                    .transactionRef(transactionRef)
                    .amount(refund.getAmount())
                    .submittedAt(refund.getSubmittedAt())
                    .shouldSubmit(false)
                    .response(toResponse(transactionRef, refund))
                    .build();
        }

        if (!configurationReady) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                    "VNPay refund configuration is incomplete");
        }

        validateRefundEligibility(order, payment);
        validateRefundAmount(payment, refund);

        String originalDate = VnpayDateUtils.getTransactionDate(payment);
        refund.markSubmitting(processedBy, VnpayDateUtils.now());

        return RefundSubmission.builder()
                .requestId(refund.getRequestId())
                .transactionRef(transactionRef)
                .originalTransactionNo(payment.getProviderTransactionNo())
                .originalTransactionDate(originalDate)
                .amount(refund.getAmount())
                .submittedAt(refund.getSubmittedAt())
                .shouldSubmit(true)
                .response(toResponse(transactionRef, refund))
                .build();
    }

    @Transactional
    public PaymentRefundResponse finishRefund(
            String transactionRef, String requestId,
            PaymentRefundStatus status, String responseCode,
            String transactionStatus, String providerRefundNo, String message) {

        Order order = lockOrder(transactionRef);
        Payment payment = lockPayment(transactionRef);
        PaymentRefund refund = getRefund(payment, requestId);

        boolean submitting = refund.getStatus() == PaymentRefundStatus.SUBMITTING;

        // Cho phép tiếp nhận kết quả đã xác thực đến sau recovery.
        boolean lateVerifiedResult =
                refund.getStatus() == PaymentRefundStatus.REQUIRES_REVIEW &&
                        RECOVERY_MESSAGE.equals(refund.getProviderMessage()) &&
                        "00".equals(responseCode) &&
                        providerRefundNo != null &&
                        providerRefundNo.matches("[0-9]{1,15}") &&
                        isVerifiedResult(status, transactionStatus);

        if (!submitting && !lateVerifiedResult) {
            return toResponse(transactionRef, refund);
        }

        return applyResult(order, payment, refund, status, responseCode,
                transactionStatus, providerRefundNo, message);
    }

    @Transactional
    public void markStaleRefundForReview(
            String transactionRef, String requestId, LocalDateTime cutoff) {

        lockOrder(transactionRef);
        Payment payment = lockPayment(transactionRef);
        PaymentRefund refund = getRefund(payment, requestId);

        if (refund.getStatus() != PaymentRefundStatus.SUBMITTING &&
                refund.getStatus() != PaymentRefundStatus.PROCESSING) return;

        if (!refund.getUpdatedAt().isBefore(cutoff)) return;

        refund.recordResult(PaymentRefundStatus.REQUIRES_REVIEW,
                null, null, null, RECOVERY_MESSAGE, VnpayDateUtils.now());
    }

    private PaymentRefund createRefund(
            Order order, Payment payment, UUID requestedBy, String reason) {

        validateRefundEligibility(order, payment);

        return refundRepository.save(new PaymentRefund(
                UUID.randomUUID().toString().replace("-", ""),
                payment.getId(), requestedBy, payment.getAmount(),
                reason, VnpayDateUtils.now()));
    }

    private PaymentRefundResponse applyResult(
            Order order, Payment payment, PaymentRefund refund,
            PaymentRefundStatus status, String responseCode,
            String transactionStatus, String providerRefundNo, String message) {

        var now = VnpayDateUtils.now();

        if (status == PaymentRefundStatus.SUCCEEDED) {
            if (!"00".equals(responseCode) ||
                    !"00".equals(transactionStatus) ||
                    providerRefundNo == null ||
                    !providerRefundNo.matches("[0-9]{1,15}")) {
                throw conflict("Invalid successful refund result");
            }

            validateRefundEligibility(order, payment);
            validateRefundAmount(payment, refund);

            payment.setRefundedAmount(refund.getAmount());
            payment.setRefundedAt(now);
            payment.setStatus(PaymentStatus.REFUNDED);
        }

        refund.recordResult(status, responseCode, transactionStatus,
                providerRefundNo, message, now);

        if (status == PaymentRefundStatus.SUCCEEDED) {
            updateOrderPaymentStatus(order);
        }

        return toResponse(payment.getTransactionRef(), refund);
    }

    private boolean isVerifiedResult(
            PaymentRefundStatus status, String transactionStatus) {

        return switch (status) {
            case SUCCEEDED -> "00".equals(transactionStatus);
            case PROCESSING -> "05".equals(transactionStatus) ||
                    "06".equals(transactionStatus);
            case REJECTED -> "09".equals(transactionStatus);
            default -> false;
        };
    }

    private void validateRefundEligibility(Order order, Payment payment) {

        if (order.getStatus() != OrderStatus.CANCELLED ||
                order.getPaymentStatus() != PaymentStatus.REFUND_PENDING ||
                payment.getPaymentMethod() != PaymentMethod.VNPAY ||
                payment.getStatus() != PaymentStatus.REFUND_PENDING ||
                payment.getPaidAt() == null ||
                !"00".equals(payment.getTransactionStatus()) ||
                !"VND".equals(payment.getCurrency()) ||
                payment.getAmount() == null ||
                payment.getAmount().signum() <= 0 ||
                payment.getRefundedAmount() == null ||
                payment.getRefundedAmount().signum() != 0 ||
                payment.getProviderTransactionNo() == null ||
                !payment.getProviderTransactionNo().matches("[0-9]{1,15}")) {

            throw conflict("Payment is not eligible for a full VNPay refund");
        }
    }

    private void validateRefundAmount(Payment payment, PaymentRefund refund) {
        if (refund.getAmount() == null ||
                refund.getAmount().compareTo(payment.getAmount()) != 0) {
            throw conflict("Refund amount does not match payment amount");
        }
    }

    private void updateOrderPaymentStatus(Order order) {

        if (order.getPaymentStatus() != PaymentStatus.REFUND_PENDING) return;

        var paidPayments = paymentRepository.findAllByOrderIdForUpdate(order.getId())
                .stream().filter(payment -> payment.getPaidAt() != null).toList();

        boolean fullyRefunded = !paidPayments.isEmpty() &&
                paidPayments.stream().allMatch(payment ->
                        payment.getStatus() == PaymentStatus.REFUNDED &&
                                payment.getRefundedAmount() != null &&
                                payment.getAmount() != null &&
                                payment.getRefundedAmount().compareTo(payment.getAmount()) == 0);

        if (fullyRefunded) order.setPaymentStatus(PaymentStatus.REFUNDED);
    }

    private PaymentRefund getRefund(Payment payment, String requestId) {
        return refundRepository.findById(requestId)
                .filter(refund -> payment.getId().equals(refund.getPaymentId()))
                .orElseThrow(() -> notFound("Refund request not found"));
    }

    private Payment lockPayment(String transactionRef) {
        return paymentRepository.findByTransactionRefForUpdate(transactionRef)
                .orElseThrow(() -> notFound("Payment not found"));
    }

    private Order lockOrder(String transactionRef) {
        UUID orderId = paymentRepository.findOrderIdByTransactionRef(transactionRef)
                .orElseThrow(() -> notFound("Payment not found"));

        return orderRepository.findByIdForUpdate(orderId)
                .orElseThrow(() -> notFound("Order not found"));
    }

    PaymentRefundResponse toResponse(String transactionRef, PaymentRefund refund) {
        return PaymentRefundResponse.builder()
                .requestId(refund.getRequestId())
                .paymentId(refund.getPaymentId())
                .transactionRef(transactionRef)
                .amount(refund.getAmount())
                .status(refund.getStatus())
                .reason(refund.getReason())
                .requestedBy(refund.getRequestedBy())
                .processedBy(refund.getProcessedBy())
                .providerResponseCode(refund.getProviderResponseCode())
                .providerTransactionStatus(refund.getProviderTransactionStatus())
                .providerRefundNo(refund.getProviderRefundNo())
                .providerMessage(refund.getProviderMessage())
                .createdAt(refund.getCreatedAt())
                .submittedAt(refund.getSubmittedAt())
                .completedAt(refund.getCompletedAt())
                .updatedAt(refund.getUpdatedAt())
                .build();
    }

    private ResponseStatusException conflict(String message) {
        return new ResponseStatusException(HttpStatus.CONFLICT, message);
    }

    private ResponseStatusException notFound(String message) {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, message);
    }
}