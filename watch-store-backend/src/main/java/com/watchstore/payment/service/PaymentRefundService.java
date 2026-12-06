package com.watchstore.payment.service;

import com.watchstore.payment.config.VnpayProperties;
import com.watchstore.payment.dto.request.VnpayRefundRequest;
import com.watchstore.payment.dto.response.PaymentRefundResponse;
import com.watchstore.payment.dto.response.VnpayRefundResponse;
import com.watchstore.payment.entity.Payment;
import com.watchstore.payment.enums.PaymentRefundStatus;
import com.watchstore.payment.integration.vnpay.VnpayDateUtils;
import com.watchstore.payment.integration.vnpay.VnpayRefundClient;
import com.watchstore.payment.integration.vnpay.VnpaySignatureUtils;
import com.watchstore.payment.repository.PaymentRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.web.server.ResponseStatusException;

import java.util.Objects;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class PaymentRefundService {

    private final PaymentRepository paymentRepository;
    private final PaymentRefundTransactionService transactions;
    private final VnpayProperties properties;
    private final VnpayRefundClient client;

    @Transactional(propagation = Propagation.NEVER)
    public PaymentRefundResponse refund(String transactionRef, UUID requestedBy) {
        Payment payment = paymentRepository.findByTransactionRef(transactionRef)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Payment not found"));

        // Kiểm tra dữ liệu tạo request trước khi lưu trạng thái SUBMITTING.
        String requestId = UUID.randomUUID().toString().replace("-", "");
        String originalDate = VnpayDateUtils.getTransactionDate(payment);
        String ipAddress = properties.getQueryIpAddress();

        if (ipAddress == null || ipAddress.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE, "VNPay API IP address is required");
        }

        var refund = transactions.createRefund(transactionRef, requestId, requestedBy);
        if (!requestId.equals(refund.getRequestId())) {
            return transactions.toResponse(transactionRef, refund);
        }

        var request = VnpayRefundRequest.builder()
                .requestId(requestId)
                .version(properties.getVersion())
                .tmnCode(properties.getTmnCode())
                .transactionRef(transactionRef)
                .amount(refund.getAmount().movePointRight(2).toBigIntegerExact().toString())
                .originalTransactionNo(payment.getProviderTransactionNo())
                .originalTransactionDate(originalDate)
                .createBy(requestedBy.toString().replace("-", ""))
                .createDate(VnpayDateUtils.format(refund.getCreatedAt()))
                .ipAddress(ipAddress)
                .orderInfo("Hoan tien " + requestId)
                .build();

        log.debug(
                "Sending VNPay refund. ref={}, requestId={}, tmnCode={}, type={}, "
                        + "originalTransactionNo={}, transactionDate={}, createDate={}, "
                        + "amount={}, ipAddress={}",
                transactionRef,
                requestId,
                request.getTmnCode(),
                request.getTransactionType(),
                request.getOriginalTransactionNo(),
                request.getOriginalTransactionDate(),
                request.getCreateDate(),
                request.getAmount(),
                request.getIpAddress()
        );

        VnpayRefundResponse response;
        try {
            response = client.refund(request);
        } catch (RestClientResponseException e) {
            log.warn("VNPay refund HTTP error. ref={}, requestId={}, httpStatus={}",
                    transactionRef, requestId, e.getStatusCode().value());

            return transactions.finishRefund(
                    transactionRef, requestId, PaymentRefundStatus.REQUIRES_REVIEW,
                    null, null, null);
        } catch (RestClientException e) {
            log.warn("VNPay refund request failed. ref={}, requestId={}, errorType={}",
                    transactionRef, requestId, e.getClass().getSimpleName());

            return transactions.finishRefund(
                    transactionRef, requestId, PaymentRefundStatus.REQUIRES_REVIEW,
                    null, null, null);
        }

        String responseCode = response == null
                ? null : twoDigitCode(response.getResponseCode());
        String transactionStatus = response == null
                ? null : twoDigitCode(response.getTransactionStatus());
        String verificationFailure = getVerificationFailure(request, response);

        if (responseCode != null && !"00".equals(responseCode)) {
            log.warn(
                    "VNPay refund returned an error code. ref={}, requestId={}, code={}, "
                            + "providerStatus={}, message={}, hasSignature={}, verification={}",
                    transactionRef,
                    requestId,
                    responseCode,
                    transactionStatus,
                    summarizeMessage(response.getMessage()),
                    hasSignature(response),
                    verificationFailure == null ? "verified" : verificationFailure
            );
        } else if (verificationFailure != null) {
            log.warn(
                    "VNPay refund response could not be verified. ref={}, requestId={}, "
                            + "code={}, providerStatus={}, hasSignature={}, reason={}",
                    transactionRef,
                    requestId,
                    responseCode,
                    transactionStatus,
                    hasSignature(response),
                    verificationFailure
            );
        }

        if (verificationFailure != null) {
            return transactions.finishRefund(
                    transactionRef, requestId, PaymentRefundStatus.REQUIRES_REVIEW,
                    responseCode, null, null);
        }

        String refundNo = response.getTransactionNo();
        PaymentRefundStatus refundStatus = resolveStatus(responseCode, transactionStatus);

        log.info(
                "VNPay refund response verified. ref={}, requestId={}, code={}, "
                        + "providerStatus={}, refundStatus={}",
                transactionRef, requestId, responseCode, transactionStatus, refundStatus
        );

        return transactions.finishRefund(
                transactionRef, requestId, refundStatus, responseCode, transactionStatus, refundNo);
    }

    // Trả về nguyên nhân đầu tiên khiến phản hồi không thể xác minh.
    private String getVerificationFailure(
            VnpayRefundRequest request, VnpayRefundResponse response
    ) {
        if (response == null) {
            return "EMPTY_RESPONSE";
        }

        if (!hasSignature(response)) {
            return "MISSING_SIGNATURE";
        }

        if (!VnpaySignatureUtils.verifyRefundResponse(properties.getSecretKey(), response)) {
            return "INVALID_SIGNATURE";
        }

        if (!Objects.equals(request.getCommand(), response.getCommand())) {
            return "COMMAND_MISMATCH";
        }

        if (!Objects.equals(request.getTmnCode(), response.getTmnCode())) {
            return "MERCHANT_MISMATCH";
        }

        if (!Objects.equals(request.getTransactionRef(), response.getTransactionRef())) {
            return "TRANSACTION_REF_MISMATCH";
        }

        if (!Objects.equals(request.getAmount(), response.getAmount())) {
            return "AMOUNT_MISMATCH";
        }

        if (!Objects.equals(request.getTransactionType(), response.getTransactionType())) {
            return "TRANSACTION_TYPE_MISMATCH";
        }

        if (!Objects.equals(request.getOrderInfo(), response.getOrderInfo())) {
            return "ORDER_INFO_MISMATCH";
        }

        if (response.getTransactionNo() == null
                || !response.getTransactionNo().matches("[0-9]{1,15}")) {
            return "INVALID_REFUND_TRANSACTION_NO";
        }

        return null;
    }

    private PaymentRefundStatus resolveStatus(String responseCode, String transactionStatus) {
        if ("09".equals(transactionStatus)) {
            return PaymentRefundStatus.REJECTED;
        }

        if (!"00".equals(responseCode) || transactionStatus == null) {
            return PaymentRefundStatus.REQUIRES_REVIEW;
        }

        return switch (transactionStatus) {
            case "00" -> PaymentRefundStatus.SUCCEEDED;
            case "05", "06" -> PaymentRefundStatus.PROCESSING;
            default -> PaymentRefundStatus.REQUIRES_REVIEW;
        };
    }

    private boolean hasSignature(VnpayRefundResponse response) {
        return response != null
                && response.getSecureHash() != null
                && !response.getSecureHash().isBlank();
    }

    private String summarizeMessage(String value) {
        if (value == null || value.isBlank()) {
            return "(empty)";
        }

        String singleLine = value.replaceAll("\\p{Cntrl}", " ").trim();
        return singleLine.substring(0, Math.min(singleLine.length(), 200));
    }

    private String twoDigitCode(String value) {
        return value != null && value.matches("[0-9]{2}") ? value : null;
    }
}