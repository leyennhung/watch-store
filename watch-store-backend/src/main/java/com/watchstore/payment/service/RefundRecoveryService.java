package com.watchstore.payment.service;

import com.watchstore.payment.enums.PaymentRefundStatus;
import com.watchstore.payment.integration.vnpay.VnpayDateUtils;
import com.watchstore.payment.repository.PaymentRefundRepository;
import com.watchstore.payment.repository.PaymentRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class RefundRecoveryService {

    private final PaymentRefundRepository refundRepository;
    private final PaymentRepository paymentRepository;
    private final PaymentRefundTransactionService transactions;

    @Value("${payment.refund.stale-after-minutes:30}")
    private long staleAfterMinutes = 30;

    @Scheduled(fixedDelayString = "${payment.refund.recovery-interval-ms:60000}")
    public void recoverStaleRefunds() {

        var cutoff = VnpayDateUtils.now().minusMinutes(staleAfterMinutes);

        var refunds = refundRepository.findTop100ByStatusInAndUpdatedAtBefore(
                List.of(PaymentRefundStatus.SUBMITTING,
                        PaymentRefundStatus.PROCESSING), cutoff);

        for (var refund : refunds) {
            try {
                paymentRepository.findById(refund.getPaymentId())
                        .ifPresentOrElse(
                                payment -> transactions.markStaleRefundForReview(
                                        payment.getTransactionRef(),
                                        refund.getRequestId(), cutoff),
                                () -> log.error("Refund payment not found. requestId={}",
                                        refund.getRequestId()));

            } catch (RuntimeException e) {
                log.error("Refund recovery failed. requestId={}",
                        refund.getRequestId(), e);
            }
        }
    }
}