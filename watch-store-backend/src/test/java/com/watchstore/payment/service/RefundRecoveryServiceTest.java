package com.watchstore.payment.service;

import com.watchstore.payment.entity.Payment;
import com.watchstore.payment.entity.PaymentRefund;
import com.watchstore.payment.enums.PaymentRefundStatus;
import com.watchstore.payment.repository.PaymentRefundRepository;
import com.watchstore.payment.repository.PaymentRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class RefundRecoveryServiceTest {

    @Mock
    private PaymentRefundRepository refundRepository;

    @Mock
    private PaymentRepository paymentRepository;

    @Mock
    private PaymentRefundTransactionService transactions;

    @InjectMocks
    private RefundRecoveryService service;

    @Test
    void shouldRecoverStaleRefund() {

        UUID paymentId = UUID.randomUUID();

        var refund = mock(PaymentRefund.class);
        var payment = mock(Payment.class);

        when(refund.getPaymentId()).thenReturn(paymentId);
        when(refund.getRequestId()).thenReturn("REFUND_01");
        when(payment.getTransactionRef()).thenReturn("PAYMENT_01");

        when(refundRepository.findTop100ByStatusInAndUpdatedAtBefore(
                anyCollection(), any(LocalDateTime.class)))
                .thenReturn(List.of(refund));

        when(paymentRepository.findById(paymentId))
                .thenReturn(Optional.of(payment));

        service.recoverStaleRefunds();

        verify(transactions).markStaleRefundForReview(
                eq("PAYMENT_01"), eq("REFUND_01"), any(LocalDateTime.class));

        verify(refundRepository).findTop100ByStatusInAndUpdatedAtBefore(
                eq(List.of(PaymentRefundStatus.SUBMITTING,
                        PaymentRefundStatus.PROCESSING)),
                any(LocalDateTime.class));
    }

    @Test
    void shouldDoNothingWhenNoStaleRefunds() {

        when(refundRepository.findTop100ByStatusInAndUpdatedAtBefore(
                anyCollection(), any(LocalDateTime.class)))
                .thenReturn(List.of());

        service.recoverStaleRefunds();

        verifyNoInteractions(paymentRepository, transactions);
    }

    @Test
    void shouldSkipRefundWhenPaymentNotFound() {

        UUID paymentId = UUID.randomUUID();
        var refund = mock(PaymentRefund.class);

        when(refund.getPaymentId()).thenReturn(paymentId);
        when(refund.getRequestId()).thenReturn("REFUND_01");

        when(refundRepository.findTop100ByStatusInAndUpdatedAtBefore(
                anyCollection(), any(LocalDateTime.class)))
                .thenReturn(List.of(refund));

        when(paymentRepository.findById(paymentId))
                .thenReturn(Optional.empty());

        service.recoverStaleRefunds();

        verifyNoInteractions(transactions);
    }

    @Test
    void shouldContinueWhenOneRefundRecoveryFails() {

        UUID firstId = UUID.randomUUID();
        UUID secondId = UUID.randomUUID();

        var first = mock(PaymentRefund.class);
        var second = mock(PaymentRefund.class);
        var payment = mock(Payment.class);

        when(first.getPaymentId()).thenReturn(firstId);
        when(first.getRequestId()).thenReturn("REFUND_01");
        when(second.getPaymentId()).thenReturn(secondId);
        when(second.getRequestId()).thenReturn("REFUND_02");

        when(payment.getTransactionRef()).thenReturn("PAYMENT_02");

        when(refundRepository.findTop100ByStatusInAndUpdatedAtBefore(
                anyCollection(), any(LocalDateTime.class)))
                .thenReturn(List.of(first, second));

        when(paymentRepository.findById(firstId))
                .thenThrow(new IllegalStateException("Database error"));

        when(paymentRepository.findById(secondId))
                .thenReturn(Optional.of(payment));

        service.recoverStaleRefunds();

        verify(transactions).markStaleRefundForReview(
                eq("PAYMENT_02"), eq("REFUND_02"), any(LocalDateTime.class));
    }
}