package com.watchstore.payment.service;

import com.watchstore.order.entity.Order;
import com.watchstore.order.enums.OrderStatus;
import com.watchstore.order.repository.OrderRepository;
import com.watchstore.payment.entity.Payment;
import com.watchstore.payment.entity.PaymentRefund;
import com.watchstore.payment.enums.PaymentMethod;
import com.watchstore.payment.enums.PaymentRefundStatus;
import com.watchstore.payment.enums.PaymentStatus;
import com.watchstore.payment.repository.PaymentRefundRepository;
import com.watchstore.payment.repository.PaymentRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class PaymentRefundTransactionServiceTest {

    private static final String REF = "TEST_TRANSACTION_REF";
    private static final String REQUEST_ID = "TEST_REFUND_REQUEST";
    private static final UUID ORDER_ID = UUID.randomUUID();
    private static final UUID PAYMENT_ID = UUID.randomUUID();
    private static final UUID ACTOR = UUID.randomUUID();
    private static final BigDecimal AMOUNT = new BigDecimal("4274900.00");

    @Mock
    private OrderRepository orderRepository;

    @Mock
    private PaymentRepository paymentRepository;

    @Mock
    private PaymentRefundRepository refundRepository;

    @Mock
    private Order order;

    @Mock
    private Payment payment;

    @InjectMocks
    private PaymentRefundTransactionService service;

    private PaymentRefund refund;

    @BeforeEach
    void setUp() {

        var now = LocalDateTime.now().minusHours(1);

        refund = new PaymentRefund(
                REQUEST_ID, PAYMENT_ID, ACTOR,
                AMOUNT, "Test refund", now);

        refund.markSubmitting(ACTOR, now);

        when(paymentRepository.findOrderIdByTransactionRef(REF))
                .thenReturn(Optional.of(ORDER_ID));

        when(orderRepository.findByIdForUpdate(ORDER_ID))
                .thenReturn(Optional.of(order));

        when(paymentRepository.findByTransactionRefForUpdate(REF))
                .thenReturn(Optional.of(payment));

        when(payment.getId()).thenReturn(PAYMENT_ID);

        lenient().when(payment.getTransactionRef()).thenReturn(REF);
        lenient().when(refundRepository.findById(REQUEST_ID))
                .thenReturn(Optional.of(refund));
    }

    private void mockEligiblePayment() {

        when(order.getStatus()).thenReturn(OrderStatus.CANCELLED);
        when(order.getPaymentStatus()).thenReturn(PaymentStatus.REFUND_PENDING);

        when(payment.getPaymentMethod()).thenReturn(PaymentMethod.VNPAY);
        when(payment.getStatus()).thenReturn(PaymentStatus.REFUND_PENDING);
        when(payment.getPaidAt()).thenReturn(LocalDateTime.now().minusDays(1));
        when(payment.getTransactionStatus()).thenReturn("00");
        when(payment.getCurrency()).thenReturn("VND");
        when(payment.getAmount()).thenReturn(AMOUNT);
        when(payment.getRefundedAmount()).thenReturn(BigDecimal.ZERO);
        when(payment.getProviderTransactionNo()).thenReturn("123456789");
    }

    @Test
    void shouldCompleteFullRefund() {

        mockEligiblePayment();

        when(order.getId()).thenReturn(ORDER_ID);
        when(paymentRepository.findAllByOrderIdForUpdate(ORDER_ID))
                .thenReturn(List.of(payment));

        // Mô phỏng thay đổi trạng thái trên Entity sau setter.
        doAnswer(invocation -> {
            when(payment.getStatus()).thenReturn(invocation.getArgument(0));
            return null;
        }).when(payment).setStatus(PaymentStatus.REFUNDED);

        doAnswer(invocation -> {
            when(payment.getRefundedAmount()).thenReturn(invocation.getArgument(0));
            return null;
        }).when(payment).setRefundedAmount(AMOUNT);

        var result = service.finishRefund(
                REF, REQUEST_ID, PaymentRefundStatus.SUCCEEDED,
                "00", "00", "987654321", "Success");

        assertEquals(PaymentRefundStatus.SUCCEEDED, result.getStatus());
        assertNotNull(refund.getCompletedAt());

        verify(payment).setRefundedAmount(AMOUNT);
        verify(payment).setRefundedAt(any(LocalDateTime.class));
        verify(payment).setStatus(PaymentStatus.REFUNDED);
        verify(order).setPaymentStatus(PaymentStatus.REFUNDED);
    }

    @ParameterizedTest
    @EnumSource(value = PaymentRefundStatus.class,
            names = {"PROCESSING", "REJECTED", "REQUIRES_REVIEW"})
    void shouldNotMarkPaymentRefundedWhenNotSucceeded(
            PaymentRefundStatus status) {

        String transactionStatus = switch (status) {
            case PROCESSING -> "05";
            case REJECTED -> "09";
            default -> null;
        };

        var result = service.finishRefund(
                REF, REQUEST_ID, status,
                status == PaymentRefundStatus.REQUIRES_REVIEW ? "99" : "00",
                transactionStatus, null, "Test result");

        assertEquals(status, result.getStatus());

        verify(payment, never()).setRefundedAmount(any());
        verify(payment, never()).setRefundedAt(any());
        verify(payment, never()).setStatus(any());
        verify(order, never()).setPaymentStatus(any());
    }

    @Test
    void shouldIgnoreDuplicateRefundResult() {

        refund.recordResult(PaymentRefundStatus.SUCCEEDED,
                "00", "00", "987654321", "Success", LocalDateTime.now());

        var result = service.finishRefund(
                REF, REQUEST_ID, PaymentRefundStatus.SUCCEEDED,
                "00", "00", "987654321", "Success");

        assertEquals(PaymentRefundStatus.SUCCEEDED, result.getStatus());

        verify(payment, never()).setRefundedAmount(any());
        verify(payment, never()).setStatus(any());
    }

    @Test
    void shouldRejectInvalidSuccessResult() {

        assertThrows(ResponseStatusException.class, () ->
                service.finishRefund(
                        REF, REQUEST_ID, PaymentRefundStatus.SUCCEEDED,
                        "99", null, null, "Invalid response"));

        assertEquals(PaymentRefundStatus.SUBMITTING, refund.getStatus());

        verify(payment, never()).setRefundedAmount(any());
    }

    @Test
    void shouldMoveStaleRefundToReview() {

        service.markStaleRefundForReview(
                REF, REQUEST_ID, LocalDateTime.now().minusMinutes(30));

        assertEquals(PaymentRefundStatus.REQUIRES_REVIEW, refund.getStatus());
        assertEquals("REFUND_RESULT_REQUIRES_RECONCILIATION",
                refund.getProviderMessage());

        verify(payment, never()).setStatus(any());
    }

    @Test
    void shouldNotRecoverRecentRefund() {

        service.markStaleRefundForReview(
                REF, REQUEST_ID, LocalDateTime.now().minusHours(2));

        assertEquals(PaymentRefundStatus.SUBMITTING, refund.getStatus());
    }

    @Test
    void shouldAcceptLateVerifiedResultAfterRecovery() {

        service.markStaleRefundForReview(
                REF, REQUEST_ID, LocalDateTime.now().minusMinutes(30));

        var result = service.finishRefund(
                REF, REQUEST_ID, PaymentRefundStatus.PROCESSING,
                "00", "05", "987654321", "Processing");

        assertEquals(PaymentRefundStatus.PROCESSING, result.getStatus());
    }

    @Test
    void shouldNotOverwriteReviewWithUnverifiedResult() {

        refund.recordResult(PaymentRefundStatus.REQUIRES_REVIEW,
                "99", null, null, "MISSING_SIGNATURE", LocalDateTime.now());

        var result = service.finishRefund(
                REF, REQUEST_ID, PaymentRefundStatus.SUCCEEDED,
                "00", "00", "987654321", "Success");

        assertEquals(PaymentRefundStatus.REQUIRES_REVIEW, result.getStatus());

        verify(payment, never()).setRefundedAmount(any());
    }
}