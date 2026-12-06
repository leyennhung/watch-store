package com.watchstore.payment.integration.vnpay;

import com.watchstore.payment.dto.request.VnpayQueryRequest;
import com.watchstore.payment.dto.response.VnpayQueryResponse;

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
import com.watchstore.payment.dto.request.VnpayRefundRequest;
import com.watchstore.payment.dto.response.VnpayRefundResponse;

public final class VnpaySignatureUtils {

    private VnpaySignatureUtils() {}

    // Sắp xếp và encode tham số thanh toán, Return và IPN.
    public static String buildQuery(Map<String, String> params) {
        return new TreeMap<>(params).entrySet().stream()
                .filter(entry -> entry.getValue() != null
                        && !entry.getValue().isEmpty())
                .filter(entry -> !"vnp_SecureHash".equals(entry.getKey()))
                .filter(entry -> !"vnp_SecureHashType".equals(entry.getKey()))
                .map(entry -> encode(entry.getKey()) + "=" + encode(entry.getValue()))
                .collect(Collectors.joining("&"));
    }

    // Tạo chữ ký HMAC-SHA512.
    public static String sign(String secret, String data) {
        try {
            Mac mac = Mac.getInstance("HmacSHA512");
            SecretKeySpec key = new SecretKeySpec(
                    secret.getBytes(StandardCharsets.UTF_8), "HmacSHA512");

            mac.init(key);

            return HexFormat.of().formatHex(
                    mac.doFinal(data.getBytes(StandardCharsets.UTF_8)));

        } catch (Exception e) {
            throw new IllegalStateException(
                    "Cannot generate VNPay signature", e);
        }
    }

    // Xác minh chữ ký Return và IPN.
    public static boolean verify(String secret, Map<String, String> params) {
        return verifyHash(
                secret,
                buildQuery(params),
                params.get("vnp_SecureHash"));
    }

    // Tạo dữ liệu ký request QueryDR theo đúng thứ tự VNPay.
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

    // Tạo dữ liệu ký response QueryDR.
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

    // Xác minh chữ ký phản hồi QueryDR.
    public static boolean verifyQueryResponse(
            String secret, VnpayQueryResponse response) {

        return response != null && verifyHash(
                secret,
                buildQueryResponseData(response),
                response.getSecureHash());
    }

    // So sánh chữ ký bằng MessageDigest.
    private static boolean verifyHash(
            String secret, String data, String receivedHash) {

        if (receivedHash == null
                || !receivedHash.matches("^[a-fA-F0-9]{128}$")) {
            return false;
        }

        String expectedHash = sign(secret, data);

        return MessageDigest.isEqual(
                HexFormat.of().parseHex(expectedHash),
                HexFormat.of().parseHex(receivedHash));
    }

    // Tham số tùy chọn null được biểu diễn bằng chuỗi rỗng.
    private static String join(String... values) {
        return Arrays.stream(values)
                .map(value -> value == null ? "" : value)
                .collect(Collectors.joining("|"));
    }

    private static String encode(String value) {
        return URLEncoder.encode(value, StandardCharsets.US_ASCII);
    }

    // Tạo dữ liệu ký request hoàn tiền theo thứ tự VNPay.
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

    // Xác minh chữ ký phản hồi hoàn tiền.
    public static boolean verifyRefundResponse(String secret, VnpayRefundResponse response) {
        if (response == null) {
            return false;
        }

        String data = join(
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

        return verifyHash(secret, data, response.getSecureHash());
    }
}