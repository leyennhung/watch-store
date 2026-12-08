package com.watchstore.payment.service;
// nghiệp vụ đọc
import com.watchstore.payment.dto.response.PaymentRefundResponse;
import com.watchstore.payment.entity.Payment;
import com.watchstore.payment.enums.PaymentRefundStatus;
import com.watchstore.payment.repository.PaymentRefundRepository;
import com.watchstore.payment.repository.PaymentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class PaymentRefundQueryService {

    private final PaymentRefundRepository refundRepository;
    private final PaymentRepository paymentRepository;
    private final PaymentRefundTransactionService transactions;

    public Page<PaymentRefundResponse> getRefunds(
            PaymentRefundStatus status, Pageable pageable) {

        var page = status == null
                ? refundRepository.findAll(pageable)
                : refundRepository.findAllByStatus(status, pageable);

        var paymentIds = page.getContent().stream()
                .map(refund -> refund.getPaymentId())
                .distinct()
                .toList();
// lấy danh sách Payment
        var payments = paymentRepository.findAllById(paymentIds)
                .stream()
                .collect(Collectors.toMap(Payment::getId, Payment::getTransactionRef));

        return page.map(refund -> transactions.toResponse(
                payments.get(refund.getPaymentId()), refund));
    }

    public PaymentRefundResponse getRefund(String requestId) {

        var refund = refundRepository.findById(requestId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Refund not found"));

        var payment = paymentRepository.findById(refund.getPaymentId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Payment not found"));

        return transactions.toResponse(payment.getTransactionRef(), refund);
    }
}