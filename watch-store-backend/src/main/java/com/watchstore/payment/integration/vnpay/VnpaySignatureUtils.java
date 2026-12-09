package com.watchstore.payment.integration.vnpay;

import com.watchstore.payment.dto.request.VnpayQueryRequest;
import com.watchstore.payment.dto.request.VnpayRefundRequest;
import com.watchstore.payment.dto.response.VnpayQueryResponse;
import com.watchstore.payment.dto.response.VnpayRefundResponse;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.Arrays;
import java.util.HexFormat;
import java.util.Map;
import java.util.TreeMap;
import java.util.stream.Collectors;

public final class VnpaySignatureUtils {

    private VnpaySignatureUtils() {}

    // ==================== COMMON SIGNATURE ====================

    public static String sign(String secret, String data) {
        try {
            Mac mac = Mac.getInstance("HmacSHA512");
            mac.init(new SecretKeySpec(
                    secret.getBytes(StandardCharsets.UTF_8), "HmacSHA512"));

            return HexFormat.of().formatHex(
                    mac.doFinal(data.getBytes(StandardCharsets.UTF_8)));

        } catch (Exception e) {
            throw new IllegalStateException("Cannot generate VNPay signature", e);
        }
    }

    private static boolean verifyHash(
            String secret, String data, String receivedHash) {

        if (receivedHash == null ||
                !receivedHash.matches("^[a-fA-F0-9]{128}$")) {
            return false;
        }

        return MessageDigest.isEqual(
                HexFormat.of().parseHex(sign(secret, data)),
                HexFormat.of().parseHex(receivedHash));
    }

    private static String join(String... values) {
        return Arrays.stream(values)
                .map(value -> value == null ? "" : value)
                .collect(Collectors.joining("|"));
    }

    private static String encode(String value) {
        return URLEncoder.encode(value, StandardCharsets.US_ASCII);
    }

    // ==================== PAYMENT / RETURN / IPN ====================

    public static String buildQuery(Map<String, String> params) {
        return new TreeMap<>(params).entrySet().stream()
                .filter(entry -> entry.getValue() != null &&
                        !entry.getValue().isEmpty())
                .filter(entry -> !"vnp_SecureHash".equals(entry.getKey()))
                .filter(entry -> !"vnp_SecureHashType".equals(entry.getKey()))
                .map(entry -> encode(entry.getKey()) + "=" + encode(entry.getValue()))
                .collect(Collectors.joining("&"));
    }

    public static boolean verify(String secret, Map<String, String> params) {
        return verifyHash(secret, buildQuery(params), params.get("vnp_SecureHash"));
    }

    // ==================== QUERY DR ====================

    public static String buildQueryRequestData(VnpayQueryRequest request) {
        return join(
                request.getRequestId(),
                request.getVersion(),
                request.getCommand(),
                request.getTmnCode(),
                request.getTransactionRef(),
                request.getTransactionDate(),
                request.getCreateDate(),
                request.getIpAddress(),
                request.getOrderInfo()
        );
    }

    public static String buildQueryResponseData(VnpayQueryResponse response) {
        return join(
                response.getResponseId(),
                response.getCommand(),
                response.getResponseCode(),
                response.getMessage(),
                response.getTmnCode(),
                response.getTransactionRef(),
                response.getAmount(),
                response.getBankCode(),
                response.getPayDate(),
                response.getTransactionNo(),
                response.getTransactionType(),
                response.getTransactionStatus(),
                response.getOrderInfo(),
                response.getPromotionCode(),
                response.getPromotionAmount()
        );
    }

    public static boolean verifyQueryResponse(
            String secret, VnpayQueryResponse response) {

        return response != null && verifyHash(
                secret, buildQueryResponseData(response), response.getSecureHash());
    }

    // ==================== REFUND ====================

    public static String buildRefundRequestData(VnpayRefundRequest request) {
        return join(
                request.getRequestId(),
                request.getVersion(),
                request.getCommand(),
                request.getTmnCode(),
                request.getTransactionType(),
                request.getTransactionRef(),
                request.getAmount(),
                request.getOriginalTransactionNo(),
                request.getOriginalTransactionDate(),
                request.getCreateBy(),
                request.getCreateDate(),
                request.getIpAddress(),
                request.getOrderInfo()
        );
    }

    public static String buildRefundResponseData(VnpayRefundResponse response) {
        return join(
                response.getResponseId(),
                response.getCommand(),
                response.getResponseCode(),
                response.getMessage(),
                response.getTmnCode(),
                response.getTransactionRef(),
                response.getAmount(),
                response.getBankCode(),
                response.getPayDate(),
                response.getTransactionNo(),
                response.getTransactionType(),
                response.getTransactionStatus(),
                response.getOrderInfo()
        );
    }

    public static boolean verifyRefundResponse(
            String secret, VnpayRefundResponse response) {

        return response != null && verifyHash(
                secret, buildRefundResponseData(response), response.getSecureHash());
    }
}