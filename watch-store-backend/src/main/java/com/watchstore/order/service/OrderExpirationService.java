package com.watchstore.order.service;
// Xử lý đơn hàng hết hạn
import com.watchstore.payment.enums.*;
import com.watchstore.payment.repository.PaymentRepository;
import com.watchstore.payment.integration.vnpay.VnpayQueryClient;
import com.watchstore.payment.service.PaymentTransactionService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.*;
import java.time.*;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class OrderExpirationService {
    private final PaymentRepository payments;
    private final VnpayQueryClient client;
    private final PaymentTransactionService transactions;
    private final OrderExpirationTransactionService expiration;

    // Gọi VNPay ngoài transaction; lỗi hoặc kết quả chưa rõ không giải phóng kho.
    @Transactional(propagation = Propagation.NEVER)
    public boolean expire(UUID orderId) {
        // 1. Kiểm tra giao dịch hiện tại.
        var attempts = payments.findByOrder_IdOrderByCreatedAtDesc(orderId);
        if (attempts.size() != 1) return false;
        var payment = attempts.get(0);
        var now = LocalDateTime.now(ZoneId.of("Asia/Ho_Chi_Minh"));
        // 2. Chỉ kiểm tra giao dịch VNPay đã hết thời hạn.
        if (payment.getPaymentMethod() != PaymentMethod.VNPAY ||
                payment.getExpiresAt() == null || payment.getExpiresAt().isAfter(now) ||
                (payment.getStatus() != PaymentStatus.PENDING && payment.getStatus() != PaymentStatus.FAILED)) return false;
        // 3. Truy vấn và xác minh kết quả thanh toán.
        var response = client.queryTransaction(payment);
        var result = transactions.processQueryResult(payment.getTransactionRef(), response);
        // 4. Không giải phóng kho khi chưa có kết luận.
        if (!"00".equals(result.getRspCode()) || !"02".equals(response.getTransactionStatus())) return false;
        // 5. Xử lý hết hạn trong transaction riêng.
        return expiration.expireVerified(orderId, payment.getId(), now);
    }
}

