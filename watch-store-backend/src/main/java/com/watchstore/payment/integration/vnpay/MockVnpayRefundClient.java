package com.watchstore.payment.integration.vnpay;

import com.watchstore.payment.config.RefundMockProperties;
import com.watchstore.payment.config.VnpayProperties;
import com.watchstore.payment.dto.request.VnpayRefundRequest;
import com.watchstore.payment.dto.response.VnpayRefundResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;
import org.springframework.web.client.ResourceAccessException;

import java.math.BigInteger;
import java.net.ConnectException;
import java.net.SocketTimeoutException;
import java.util.concurrent.ThreadLocalRandom;

@Slf4j
@Component
@RequiredArgsConstructor
@Profile("refund-demo & !prod & !production")
public class MockVnpayRefundClient implements RefundGateway {

    private final RefundMockProperties mockProperties;
    private final VnpayProperties vnpayProperties;

    @Override
    public VnpayRefundResponse refund(VnpayRefundRequest request) {
        var scenario = mockProperties.getScenario();

        log.warn("[MOCK REFUND] scenario={}, requestId={}, ref={}, amount={}",
                scenario, request.getRequestId(),
                request.getTransactionRef(), request.getAmount());

        return switch (scenario) {
            case SUCCESS -> signedResponse(
                    request, "00", "00", request.getAmount(),
                    "MOCK: Refund succeeded");

            case PROCESSING -> signedResponse(
                    request, "00", "05", request.getAmount(),
                    "MOCK: Refund processing");

            case BANK_PROCESSING -> signedResponse(
                    request, "00", "06", request.getAmount(),
                    "MOCK: Bank processing refund");

            case REJECTED -> signedResponse(
                    request, "00", "09", request.getAmount(),
                    "MOCK: Refund rejected");

            case TIMEOUT -> throw new ResourceAccessException(
                    "MOCK: VNPay read timeout",
                    new SocketTimeoutException("Simulated read timeout"));

            case NETWORK_ERROR -> throw new ResourceAccessException(
                    "MOCK: VNPay connection failed",
                    new ConnectException("Simulated connection failure"));

            case ERROR_99 -> errorResponse();

            case INVALID_SIGNATURE -> invalidSignatureResponse(request);

            case AMOUNT_MISMATCH -> signedResponse(
                    request, "00", "00",
                    new BigInteger(request.getAmount())
                            .add(BigInteger.valueOf(100)).toString(),
                    "MOCK: Amount mismatch");

            case EMPTY_RESPONSE -> null;
        };
    }

    private VnpayRefundResponse signedResponse(
            VnpayRefundRequest request, String responseCode,
            String transactionStatus, String amount, String message) {

        var response = buildResponse(
                request, responseCode, transactionStatus, amount, message);

        String data = VnpaySignatureUtils.buildRefundResponseData(response);
        response.setSecureHash(
                VnpaySignatureUtils.sign(vnpayProperties.getSecretKey(), data));

        return response;
    }

    private VnpayRefundResponse invalidSignatureResponse(
            VnpayRefundRequest request) {

        var response = signedResponse(
                request, "00", "00", request.getAmount(),
                "MOCK: Invalid signature");

        // Thay đổi chữ ký hợp lệ để mô phỏng chữ ký sai.
        String hash = response.getSecureHash();
        response.setSecureHash(
                (hash.startsWith("0") ? "1" : "0") + hash.substring(1));

        return response;
    }

    private VnpayRefundResponse errorResponse() {
        var response = new VnpayRefundResponse();
        response.setResponseCode("99");
        response.setMessage("MOCK: Unknown error");
        return response;
    }

    private VnpayRefundResponse buildResponse(
            VnpayRefundRequest request, String responseCode,
            String transactionStatus, String amount, String message) {

        var response = new VnpayRefundResponse();

        response.setResponseId(request.getRequestId());
        response.setCommand(request.getCommand());
        response.setResponseCode(responseCode);
        response.setMessage(message);
        response.setTmnCode(request.getTmnCode());
        response.setTransactionRef(request.getTransactionRef());
        response.setAmount(amount);
        response.setBankCode("NCB");
        response.setPayDate(request.getCreateDate());
        response.setTransactionNo(newTransactionNo());
        response.setTransactionType(request.getTransactionType());
        response.setTransactionStatus(transactionStatus);
        response.setOrderInfo(request.getOrderInfo());

        return response;
    }

    private String newTransactionNo() {
        return Long.toString(ThreadLocalRandom.current()
                .nextLong(100_000_000L, 1_000_000_000L));
    }
}