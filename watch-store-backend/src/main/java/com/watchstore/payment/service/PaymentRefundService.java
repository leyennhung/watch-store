package com.watchstore.payment.service;

import com.watchstore.payment.config.VnpayProperties;
import com.watchstore.payment.dto.request.VnpayRefundRequest;
import com.watchstore.payment.dto.response.PaymentRefundResponse;
import com.watchstore.payment.dto.response.RefundSubmission;
import com.watchstore.payment.dto.response.VnpayRefundResponse;
import com.watchstore.payment.enums.PaymentRefundStatus;
import com.watchstore.payment.integration.vnpay.RefundGateway;
import com.watchstore.payment.integration.vnpay.VnpayDateUtils;
import com.watchstore.payment.integration.vnpay.VnpaySignatureUtils;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestClientException;

import java.util.Objects;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class PaymentRefundService {

    private final PaymentRefundTransactionService transactions;
    private final VnpayProperties properties;
    private final RefundGateway client;

    @Transactional(propagation = Propagation.NEVER)
    public PaymentRefundResponse refund(String transactionRef, UUID processedBy) {

        var submission = transactions.prepareRefund(
                transactionRef, processedBy, isConfigurationReady());

        if (!submission.isShouldSubmit()) {
            return submission.getResponse();
        }

        String requestId = submission.getRequestId();
        VnpayRefundRequest request;
        VnpayRefundResponse response;

        try {
            request = buildRequest(submission, processedBy);

            log.info("Submitting VNPay refund. ref={}, requestId={}, amount={}",
                    transactionRef, requestId, request.getAmount());

            response = client.refund(request);

        } catch (RestClientException e) {
            log.warn("VNPay refund request failed. requestId={}, error={}",
                    requestId, e.getClass().getSimpleName());

            return requiresReview(transactionRef, requestId,
                    null, "VNPAY_REQUEST_FAILED");

        } catch (RuntimeException e) {
            log.error("Refund submission error. requestId={}", requestId, e);

            return requiresReview(transactionRef, requestId,
                    null, "REFUND_SUBMISSION_ERROR");
        }

        String responseCode = response == null
                ? null : twoDigitCode(response.getResponseCode());

        String failure;

        try {
            failure = getVerificationFailure(request, response);
        } catch (RuntimeException e) {
            log.error("Refund verification error. requestId={}", requestId, e);
            failure = "RESPONSE_VERIFICATION_ERROR";
        }

        if (failure != null) {
            log.warn("Unverified refund response. requestId={}, code={}, reason={}",
                    requestId, responseCode, failure);

            return requiresReview(
                    transactionRef, requestId, responseCode, failure);
        }

        String transactionStatus = twoDigitCode(response.getTransactionStatus());
        PaymentRefundStatus status = resolveStatus(responseCode, transactionStatus);

        log.info("Verified refund response. requestId={}, code={}, status={}",
                requestId, responseCode, status);

        return transactions.finishRefund(
                transactionRef, requestId, status, responseCode,
                transactionStatus, response.getTransactionNo(),
                summarizeMessage(response.getMessage()));
    }

    private VnpayRefundRequest buildRequest(
            RefundSubmission submission, UUID processedBy) {

        return VnpayRefundRequest.builder()
                .requestId(submission.getRequestId())
                .version(properties.getVersion())
                .tmnCode(properties.getTmnCode())
                .transactionRef(submission.getTransactionRef())
                .amount(submission.getAmount().movePointRight(2)
                        .toBigIntegerExact().toString())
                .originalTransactionNo(submission.getOriginalTransactionNo())
                .originalTransactionDate(submission.getOriginalTransactionDate())
                .createBy(processedBy.toString().replace("-", ""))
                .createDate(VnpayDateUtils.format(submission.getSubmittedAt()))
                .ipAddress(properties.getQueryIpAddress())
                .orderInfo("Hoan tien " + submission.getRequestId())
                .build();
    }

    private PaymentRefundResponse requiresReview(
            String transactionRef, String requestId,
            String responseCode, String message) {

        return transactions.finishRefund(
                transactionRef, requestId, PaymentRefundStatus.REQUIRES_REVIEW,
                responseCode, null, null, message);
    }

    private String getVerificationFailure(
            VnpayRefundRequest request, VnpayRefundResponse response) {

        if (response == null) return "EMPTY_RESPONSE";
        if (isBlank(response.getSecureHash())) return "MISSING_SIGNATURE";

        if (!VnpaySignatureUtils.verifyRefundResponse(
                properties.getSecretKey(), response))
            return "INVALID_SIGNATURE";

        if (!Objects.equals(request.getCommand(), response.getCommand()))
            return "COMMAND_MISMATCH";

        if (!Objects.equals(request.getTmnCode(), response.getTmnCode()))
            return "MERCHANT_MISMATCH";

        if (!Objects.equals(request.getTransactionRef(), response.getTransactionRef()))
            return "TRANSACTION_REF_MISMATCH";

        if (!Objects.equals(request.getAmount(), response.getAmount()))
            return "AMOUNT_MISMATCH";

        if (!Objects.equals(request.getTransactionType(), response.getTransactionType()))
            return "TRANSACTION_TYPE_MISMATCH";

        if (!Objects.equals(request.getOrderInfo(), response.getOrderInfo()))
            return "ORDER_INFO_MISMATCH";

        if (response.getTransactionNo() == null ||
                !response.getTransactionNo().matches("[0-9]{1,15}"))
            return "INVALID_REFUND_TRANSACTION_NO";

        return null;
    }

    private PaymentRefundStatus resolveStatus(
            String responseCode, String transactionStatus) {

        if (!"00".equals(responseCode) || transactionStatus == null)
            return PaymentRefundStatus.REQUIRES_REVIEW;

        return switch (transactionStatus) {
            case "00" -> PaymentRefundStatus.SUCCEEDED;
            case "05", "06" -> PaymentRefundStatus.PROCESSING;
            case "09" -> PaymentRefundStatus.REJECTED;
            default -> PaymentRefundStatus.REQUIRES_REVIEW;
        };
    }

    private boolean isConfigurationReady() {
        return !isBlank(properties.getTmnCode()) &&
                !isBlank(properties.getSecretKey()) &&
                !isBlank(properties.getQueryIpAddress()) &&
                !isBlank(properties.getVersion()) &&
                !isBlank(properties.getVnpApiUrl());
    }

    private String summarizeMessage(String value) {
        if (isBlank(value)) return null;
        String message = value.replaceAll("\\p{Cntrl}", " ").trim();
        return message.substring(0, Math.min(message.length(), 500));
    }

    private String twoDigitCode(String value) {
        return value != null && value.matches("[0-9]{2}") ? value : null;
    }

    private boolean isBlank(String value) {
        return value == null || value.isBlank();
    }
}