package com.watchstore.payment.service;

import com.watchstore.payment.dto.response.VnpayIpnResponse;
import com.watchstore.payment.dto.response.VnpayQueryResponse;
import com.watchstore.payment.entity.Payment;
import com.watchstore.payment.enums.PaymentMethod;
import com.watchstore.payment.enums.PaymentStatus;
import com.watchstore.payment.integration.vnpay.VnpayQueryClient;
import com.watchstore.payment.repository.PaymentRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
// đều pối đối soát
@Slf4j
@Service
@RequiredArgsConstructor
public class PaymentReconciliationService {

    private final PaymentRepository paymentRepository;
    private final VnpayQueryClient vnpayQueryClient;
    private final PaymentTransactionService paymentTransactionService;

    // Chủ động đối soát kết quả thanh toán với VNPay.
    public void reconcile(String transactionRef) {

        if (transactionRef == null || transactionRef.isBlank()) {
            return;
        }

        // 1. Tìm giao dịch cần đối soát.
        Payment payment = paymentRepository
                .findByTransactionRef(transactionRef)
                .orElse(null);

        if (payment == null
                || payment.getPaymentMethod() != PaymentMethod.VNPAY) {
            return;
        }

        // 2. Không truy vấn lại giao dịch đã ghi nhận thành công.
        PaymentStatus status = payment.getStatus();

        if (status == PaymentStatus.PAID
                || status == PaymentStatus.REFUND_PENDING
                || status == PaymentStatus.PARTIALLY_REFUNDED
                || status == PaymentStatus.REFUNDED) {
            return;
        }

        try {

            // 3. Gọi VNPay bên ngoài transaction giữ lock.
            VnpayQueryResponse response =
                    vnpayQueryClient.queryTransaction(payment);

            log.info("VNPay QueryDR. ref={}, responseCode={}, transactionStatus={}",
                    transactionRef,
                    response.getResponseCode(),
                    response.getTransactionStatus());

            // Truy vấn chưa thành công thì giữ nguyên trạng thái.
            if (!"00".equals(response.getResponseCode())) {
                return;
            }

            // 4. Mở transaction riêng để cập nhật Database.
            VnpayIpnResponse result =
                    paymentTransactionService.processQueryResult(
                            transactionRef, response);

            log.info("VNPay reconciliation completed. ref={}, result={}",
                    transactionRef, result.getRspCode());

        } catch (RuntimeException e) {

            // Lỗi mạng hoặc đối soát không được coi là thanh toán thất bại.
            log.error("VNPay reconciliation failed. ref={}",
                    transactionRef, e);
        }
    }
}