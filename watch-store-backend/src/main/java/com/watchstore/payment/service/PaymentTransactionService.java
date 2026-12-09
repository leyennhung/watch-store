package com.watchstore.payment.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.watchstore.order.entity.Order;
import com.watchstore.order.enums.OrderStatus;
import com.watchstore.order.enums.OrderStatusSource;
import com.watchstore.order.repository.OrderRepository;
import com.watchstore.order.service.OrderStatusService;
import com.watchstore.payment.config.VnpayProperties;
import com.watchstore.payment.dto.internal.VnpayPaymentResult;
import com.watchstore.payment.dto.response.VnpayIpnResponse;
import com.watchstore.payment.dto.response.VnpayQueryResponse;
import com.watchstore.payment.entity.Payment;
import com.watchstore.payment.enums.PaymentMethod;
import com.watchstore.payment.enums.PaymentStatus;
import com.watchstore.payment.integration.vnpay.VnpayPaymentProvider;
import com.watchstore.payment.integration.vnpay.VnpaySignatureUtils;
import com.watchstore.payment.repository.PaymentRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.env.Environment;
import org.springframework.core.env.Profiles;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.time.format.ResolverStyle;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class PaymentTransactionService {

    private static final DateTimeFormatter DATE_FORMATTER =
            DateTimeFormatter.ofPattern("uuuuMMddHHmmss")
                    .withResolverStyle(ResolverStyle.STRICT);

    private final VnpayProperties properties;
    private final VnpayPaymentProvider vnpayProvider;
    private final PaymentRepository paymentRepository;
    private final OrderRepository orderRepository;
    private final OrderStatusService orderStatusService;
    private final ObjectMapper objectMapper;
    private final Environment environment;

    // 1. Tiếp nhận thông báo thanh toán trực tiếp từ VNPay.
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public VnpayIpnResponse processIpn(Map<String, String> params) {
        return processCallback(params, "IPN");
    }

    // 2. Xử lý Return URL trong môi trường development.
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public VnpayIpnResponse processReturn(Map<String, String> params) {

        // Không cho phép Return URL cập nhật thanh toán ngoài development.
        if (!properties.isProcessReturnEnabled()
                || !environment.acceptsProfiles(Profiles.of("dev & !prod & !production"))) {

            return result("99", "Return processing is disabled");
        }

        return processCallback(params, "RETURN");
    }

    // 3. Xác minh và xử lý dữ liệu callback dùng chung.
    private VnpayIpnResponse processCallback(
            Map<String, String> params,
            String source
    ) {

        // 3.1. Kiểm tra chữ ký và mã merchant.
        if (!vnpayProvider.verifyCallback(params)) {
            return result("97", "Invalid Checksum");
        }

        // 3.2. Kiểm tra mã kết quả giao dịch.
        String responseCode = params.get("vnp_ResponseCode");
        String transactionStatus = params.get("vnp_TransactionStatus");

        if (!isValidCode(responseCode) || !isValidCode(transactionStatus)) {
            return result("99", "Invalid transaction result");
        }

        // 3.3. Chỉ xác nhận thành công khi cả hai mã đều bằng 00.
        boolean success = "00".equals(responseCode)
                && "00".equals(transactionStatus);

        // 3.4. Xác định giao dịch thất bại đã có kết luận.
        boolean definitiveFailure = "02".equals(transactionStatus)
                && !"00".equals(responseCode);

        // 3.5. Chuẩn hóa dữ liệu callback.
        VnpayPaymentResult paymentResult = VnpayPaymentResult.builder()
                .transactionRef(params.get("vnp_TxnRef"))
                .amount(params.get("vnp_Amount"))
                .responseCode(responseCode)
                .transactionStatus(transactionStatus)
                .transactionNo(params.get("vnp_TransactionNo"))
                .bankCode(params.get("vnp_BankCode"))
                .bankTransactionNo(params.get("vnp_BankTranNo"))
                .payDate(params.get("vnp_PayDate"))
                .providerResponse(toJson(params))
                .successful(success)
                .definitiveFailure(definitiveFailure)
                .source(source)
                .build();

        // 3.6. Cập nhật Payment và Order bằng nghiệp vụ dùng chung.
        return applyPaymentResult(paymentResult);
    }

    // 2. Tiếp nhận kết quả QueryDR đã truy vấn từ VNPay.
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public VnpayIpnResponse processQueryResult(
            String expectedTransactionRef,
            VnpayQueryResponse response) {

        if (!VnpaySignatureUtils.verifyQueryResponse(
                properties.getSecretKey(), response)) {

            return result("97", "Invalid Checksum");
        }

        if (!properties.getTmnCode().equals(response.getTmnCode())
                || !expectedTransactionRef.equals(response.getTransactionRef())
                || !"querydr".equals(response.getCommand())) {

            return result("01", "Transaction mismatch");
        }

        // ResponseCode của QueryDR là kết quả truy vấn,
        // không phải trực tiếp kết quả thanh toán.
        if (!"00".equals(response.getResponseCode())) {
            return result("99", "Transaction query not confirmed");
        }

        // Chỉ xử lý giao dịch thanh toán, không xử lý refund.
        if (!"01".equals(response.getTransactionType())) {
            return result("99", "Unsupported transaction type");
        }

        String transactionStatus = response.getTransactionStatus();

        if (!isValidCode(transactionStatus)) {
            return result("99", "Invalid transaction status");
        }

        VnpayPaymentResult paymentResult = VnpayPaymentResult.builder()
                .transactionRef(response.getTransactionRef())
                .amount(response.getAmount())
                .responseCode(null)
                .transactionStatus(transactionStatus)
                .transactionNo(response.getTransactionNo())
                .bankCode(response.getBankCode())
                .payDate(response.getPayDate())
                .providerResponse(toJson(response))
                .successful("00".equals(transactionStatus))
                .definitiveFailure("02".equals(transactionStatus))
                .source("QUERYDR")
                .build();

        return applyPaymentResult(paymentResult);
    }

    // 3. Nghiệp vụ cập nhật Payment và Order dùng chung.
    private VnpayIpnResponse applyPaymentResult(VnpayPaymentResult data) {

        String transactionRef = data.getTransactionRef();

        if (transactionRef == null || transactionRef.isBlank()) {
            return result("01", "Order not found");
        }

        // 3.1. Xác định Order tương ứng.
        UUID orderId = paymentRepository
                .findOrderIdByTransactionRef(transactionRef)
                .orElse(null);

        if (orderId == null) {
            return result("01", "Order not found");
        }

        // 3.2. Khóa Order trước Payment.
        Order order = orderRepository.findByIdForUpdate(orderId)
                .orElse(null);

        if (order == null) {
            return result("01", "Order not found");
        }

        Payment payment = paymentRepository
                .findByTransactionRefForUpdate(transactionRef)
                .orElse(null);

        if (payment == null
                || !orderId.equals(payment.getOrder().getId())
                || payment.getPaymentMethod() != PaymentMethod.VNPAY
                || order.getPaymentMethod() != PaymentMethod.VNPAY
                || !"VND".equals(payment.getCurrency())) {

            return result("01", "Order not found");
        }

        // 3.3. Kiểm tra số tiền thanh toán.
        if (!validateAmount(payment, data.getAmount())
                || payment.getAmount().compareTo(order.getTotalAmount()) != 0) {

            return result("04", "Invalid Amount");
        }

        // 3.4. Ngăn callback hoặc truy vấn cập nhật trùng.
        if (isFinalizedPayment(payment.getStatus())) {
            return result("02", "Order already confirmed");
        }

        // 3.5. Không thay đổi trạng thái khi chưa đủ kết luận.
        if (!data.isSuccessful() && !data.isDefinitiveFailure()) {

            log.info("VNPay transaction not finalized. ref={}, status={}, source={}",
                    transactionRef, data.getTransactionStatus(), data.getSource());

            return result("99", "Transaction requires reconciliation");
        }

        String transactionNo = normalizeTransactionNo(
                data.getTransactionNo());

        LocalDateTime paidAt = data.isSuccessful()
                ? parsePayDate(data.getPayDate()) : null;

        if (data.isSuccessful()
                && (transactionNo == null || paidAt == null)) {

            return result("99", "Invalid payment information");
        }

        // 3.6. Kiểm tra mã giao dịch VNPay chưa thuộc Payment khác.
        if (data.isSuccessful() && paymentRepository
                .findByPaymentMethodAndProviderTransactionNo(
                        PaymentMethod.VNPAY, transactionNo)
                .filter(existing -> !existing.getId().equals(payment.getId()))
                .isPresent()) {

            return result("99", "Duplicate provider transaction");
        }

        // 3.7. Lưu kết quả giao dịch đã xác minh.
        if (!"QUERYDR".equals(data.getSource())) {
            payment.setResponseCode(data.getResponseCode());
        }
        payment.setConfirmationSource(data.getSource());
        payment.setTransactionStatus(data.getTransactionStatus());
        payment.setProviderResponse(data.getProviderResponse());

        if (data.getBankCode() != null && !data.getBankCode().isBlank()) {
            payment.setBankCode(data.getBankCode());
        }

        if (data.getBankTransactionNo() != null
                && !data.getBankTransactionNo().isBlank()) {

            payment.setBankTransactionNo(data.getBankTransactionNo());
        }

        // 4. Xử lý giao dịch thành công.
        if (data.isSuccessful()) {

            payment.setProviderTransactionNo(transactionNo);
            payment.setPaidAt(paidAt);
            payment.setFailureReason(null);

            // Đã hủy, hết hạn hoặc thanh toán bằng giao dịch khác.
            if (order.getStatus() != OrderStatus.PENDING_PAYMENT
                    || order.getPaymentStatus() == PaymentStatus.PAID) {

                payment.setStatus(PaymentStatus.REFUND_PENDING);
                payment.setFailureReason(
                        "Payment received after order was closed");

                if (order.getStatus() == OrderStatus.CANCELLED
                        || order.getStatus() == OrderStatus.EXPIRED) {

                    if (order.getPaymentStatus() != PaymentStatus.PAID) {
                        order.setPaymentStatus(PaymentStatus.REFUND_PENDING);
                    }
                }

                log.warn("VNPay payment requires refund. ref={}, orderId={}",
                        transactionRef, orderId);

                return result("00", "Confirm Success");
            }

            payment.setStatus(PaymentStatus.PAID);
            order.setPaymentStatus(PaymentStatus.PAID);

            orderStatusService.transition(
                    order,
                    OrderStatus.PENDING_PAYMENT,
                    OrderStatus.PENDING_CONFIRMATION,
                    OrderStatusSource.VNPAY,
                    null,
                    "VNPay payment successful via " + data.getSource());

            log.info("VNPay payment successful. ref={}, orderId={}, source={}",
                    transactionRef, orderId, data.getSource());

            return result("00", "Confirm Success");
        }

        // 5. Xử lý giao dịch thất bại đã được xác nhận.
        if (payment.getStatus() == PaymentStatus.PENDING) {

            payment.setStatus(PaymentStatus.FAILED);
            payment.setFailureReason(
                    "VNPay transaction status: " + data.getTransactionStatus());

            if (order.getStatus() == OrderStatus.PENDING_PAYMENT
                    && order.getPaymentStatus() == PaymentStatus.PENDING) {

                order.setPaymentStatus(PaymentStatus.FAILED);
            }
        }

        return result("00", "Confirm Success");
    }

    // Kiểm tra giao dịch đã được ghi nhận thanh toán hoặc hoàn tiền.
    private boolean isFinalizedPayment(PaymentStatus status) {
        return status == PaymentStatus.PAID
                || status == PaymentStatus.REFUND_PENDING
                || status == PaymentStatus.REFUNDED
                || status == PaymentStatus.PARTIALLY_REFUNDED;
    }

    // Kiểm tra số tiền VNPay đã nhân 100.
    private boolean validateAmount(Payment payment, String amount) {

        if (amount == null || !amount.matches("[0-9]{1,12}")) {
            return false;
        }

        BigDecimal expectedAmount = payment.getAmount()
                .multiply(BigDecimal.valueOf(100));

        return expectedAmount.compareTo(new BigDecimal(amount)) == 0;
    }

    private boolean isValidCode(String value) {
        return value != null && value.matches("[0-9]{2}");
    }

    private String normalizeTransactionNo(String value) {

        if (value == null
                || !value.matches("[0-9]{1,15}")
                || value.matches("0+")) {
            return null;
        }

        return value;
    }

    private LocalDateTime parsePayDate(String value) {

        if (value == null || !value.matches("[0-9]{14}")) {
            return null;
        }

        try {
            return LocalDateTime.parse(value, DATE_FORMATTER);

        } catch (Exception e) {
            return null;
        }
    }

    // Chuyển IPN thành JSON, không lưu chữ ký.
    private String toJson(Map<String, String> params) {

        Map<String, String> snapshot = new HashMap<>(params);

        snapshot.remove("vnp_SecureHash");
        snapshot.remove("vnp_SecureHashType");

        return serialize(snapshot);
    }

    // Chuyển QueryDR thành JSON, không lưu chữ ký.
    private String toJson(VnpayQueryResponse response) {

        var snapshot = objectMapper.valueToTree(response);

        if (snapshot instanceof
                com.fasterxml.jackson.databind.node.ObjectNode node) {

            node.remove("vnp_SecureHash");
        }

        return serialize(snapshot);
    }

    private String serialize(Object value) {

        try {
            return objectMapper.writeValueAsString(value);

        } catch (JsonProcessingException e) {
            throw new IllegalStateException(
                    "Cannot serialize VNPay response", e);
        }
    }

    private VnpayIpnResponse result(String code, String message) {
        return new VnpayIpnResponse(code, message);
    }
}