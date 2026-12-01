package com.watchstore.payment.integration.vnpay;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.watchstore.payment.config.VnpayProperties;
import com.watchstore.payment.dto.request.VnpayQueryRequest;
import com.watchstore.payment.dto.response.VnpayQueryResponse;
import com.watchstore.payment.entity.Payment;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Slf4j
@Component
public class VnpayQueryClient {

    private static final ZoneId ZONE_ID = ZoneId.of("Asia/Ho_Chi_Minh");
    private static final DateTimeFormatter DATE_FORMATTER =
            DateTimeFormatter.ofPattern("yyyyMMddHHmmss");

    private final VnpayProperties properties;
    private final VnpayPaymentProvider vnpayProvider;
    private final RestClient restClient;
    private final ObjectMapper objectMapper;

    public VnpayQueryClient(
            VnpayProperties properties,
            VnpayPaymentProvider vnpayProvider,
            ObjectMapper objectMapper) {

        this.properties = properties;
        this.vnpayProvider = vnpayProvider;
        this.objectMapper = objectMapper;

        SimpleClientHttpRequestFactory factory =
                new SimpleClientHttpRequestFactory();

        factory.setConnectTimeout(
                Math.toIntExact(properties.getConnectTimeout().toMillis()));

        factory.setReadTimeout(
                Math.toIntExact(properties.getReadTimeout().toMillis()));

        this.restClient = RestClient.builder()
                .requestFactory(factory)
                .build();
    }

    // Truy vấn và xác minh kết quả giao dịch từ VNPay.
    public VnpayQueryResponse queryTransaction(Payment payment) {

        // 1. Kiểm tra cấu hình và thông tin thanh toán.
        validateConfig();
        validatePayment(payment);

        // 2. Tạo request đã được ký.
        VnpayQueryRequest request = buildRequest(payment);

        // 3. Gửi yêu cầu truy vấn đến VNPay.
        String rawResponse = sendRequest(request);

        // 4. Phân tích phản hồi.
        VnpayQueryResponse response = parseResponse(rawResponse);

        // 5. Kiểm tra kết quả truy vấn và xác minh chữ ký.
        validateResponseCode(response);
        validateSignature(response);

        // 6. Đối chiếu thông tin giao dịch.
        validateResponse(payment, response);

        return response;
    }

    // Kiểm tra cấu hình VNPay QueryDR.
    private void validateConfig() {

        vnpayProvider.validateConfig();

        if (isBlank(properties.getVnpApiUrl())
                || isBlank(properties.getVersion())
                || isBlank(properties.getQueryIpAddress())) {

            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "VNPay QueryDR configuration is unavailable");
        }
    }

    // Kiểm tra dữ liệu Payment dùng để truy vấn.
    private void validatePayment(Payment payment) {

        if (payment == null
                || payment.getCreatedAt() == null
                || isBlank(payment.getTransactionRef())) {

            throw new IllegalStateException(
                    "Invalid payment query information");
        }
    }

    // Tạo request QueryDR và chữ ký tương ứng.
    private VnpayQueryRequest buildRequest(Payment payment) {

        String requestId = UUID.randomUUID()
                .toString()
                .replace("-", "");

        String transactionDate = payment.getCreatedAt()
                .format(DATE_FORMATTER);

        String createDate = LocalDateTime.now(ZONE_ID)
                .format(DATE_FORMATTER);

        VnpayQueryRequest request = VnpayQueryRequest.builder()
                .requestId(requestId)
                .version(properties.getVersion())
                .command("querydr")
                .tmnCode(properties.getTmnCode())
                .transactionRef(payment.getTransactionRef())
                .transactionDate(transactionDate)
                .createDate(createDate)
                .ipAddress(properties.getQueryIpAddress())
                .orderInfo("Query payment " + payment.getTransactionRef())
                .build();

        // Tạo chuỗi dữ liệu và ký HMAC-SHA512.
        String hashData =
                VnpaySignatureUtils.buildQueryRequestData(request);

        String signature =
                VnpaySignatureUtils.sign(properties.getSecretKey(), hashData);

        log.debug("[VNPAY QUERY HASH DATA] {}", hashData);

        log.debug("[VNPAY QUERY HASH LENGTH] {}", signature.length());

        return request.toBuilder()
                .secureHash(signature)
                .build();
    }

    // Gửi HTTP POST JSON đến API QueryDR.
    private String sendRequest(VnpayQueryRequest request) {

        try {
            String requestBody =
                    objectMapper.writeValueAsString(request);

            logRequest(requestBody);

            String rawResponse = restClient.post()
                    .uri(properties.getVnpApiUrl())
                    .contentType(MediaType.APPLICATION_JSON)
                    .accept(MediaType.APPLICATION_JSON)
                    .body(requestBody)
                    .retrieve()
                    .body(String.class);

            if (isBlank(rawResponse)) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_GATEWAY,
                        "Empty VNPay query response");
            }

            return rawResponse;

        } catch (JsonProcessingException e) {

            throw new IllegalStateException(
                    "Cannot serialize VNPay query request", e);

        } catch (RestClientResponseException e) {

            log.warn("[VNPAY QUERY HTTP ERROR] status={}",
                    e.getStatusCode());

            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "VNPay QueryDR returned an HTTP error", e);

        } catch (RestClientException e) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Cannot connect to VNPay QueryDR API", e);
        }
    }

    // Kiểm tra JSON request thực tế, không ghi giá trị checksum.
    private void logRequest(String requestBody)
            throws JsonProcessingException {

        ObjectNode json =
                (ObjectNode) objectMapper.readTree(requestBody);

        String secureHash =
                json.path("vnp_SecureHash").asText("");

        log.info("[VNPAY QUERY URL] {}", properties.getVnpApiUrl());

        log.info("[VNPAY QUERY REQUEST] ref={}, transactionDate={}, createDate={}, ipAddress={}",
                json.path("vnp_TxnRef").asText(),
                json.path("vnp_TransactionDate").asText(),
                json.path("vnp_CreateDate").asText(),
                json.path("vnp_IpAddr").asText());

        log.debug("[VNPAY QUERY REQUEST FIELDS] {}", getFieldNames(json));

        log.debug("[VNPAY QUERY REQUEST SIGNATURE] present={}, hashLength={}",
                json.hasNonNull("vnp_SecureHash"),
                secureHash.length());

        json.remove("vnp_SecureHash");

        log.info("[VNPAY QUERY REQUEST JSON] {}", json);
    }

    // Đọc JSON phản hồi và chuyển thành DTO.
    private VnpayQueryResponse parseResponse(String rawResponse) {

        try {
            JsonNode json = objectMapper.readTree(rawResponse);

            if (json == null || !json.isObject()) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_GATEWAY,
                        "Invalid VNPay query response structure");
            }

            log.debug("[VNPAY QUERY FIELDS] {}", getFieldNames(json));

            log.info("[VNPAY QUERY RAW] code={}, message={}, status={}, hasHash={}, hashLength={}",
                    json.path("vnp_ResponseCode").asText("MISSING"),
                    json.path("vnp_Message").asText("MISSING"),
                    json.path("vnp_TransactionStatus").asText("MISSING"),
                    json.hasNonNull("vnp_SecureHash"),
                    json.path("vnp_SecureHash").asText("").length());

            // Log nội dung phản hồi đã loại bỏ checksum.
            ObjectNode debugJson = ((ObjectNode) json).deepCopy();
            debugJson.remove("vnp_SecureHash");

            log.info("[VNPAY QUERY RAW RESPONSE] {}", debugJson);

            VnpayQueryResponse response = objectMapper.treeToValue(
                    json, VnpayQueryResponse.class);

            log.info("[VNPAY QUERY RESPONSE] code={}, message={}, status={}, type={}",
                    response.getResponseCode(),
                    response.getMessage(),
                    response.getTransactionStatus(),
                    response.getTransactionType());

            return response;

        } catch (JsonProcessingException e) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Cannot parse VNPay query response", e);
        }
    }

    // Kiểm tra kết quả yêu cầu truy vấn.
    private void validateResponseCode(VnpayQueryResponse response) {

        String responseCode = response.getResponseCode();

        if (isBlank(responseCode)
                || !responseCode.matches("[0-9]{2}")) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Missing or invalid VNPay query response code");
        }

        if (!"00".equals(responseCode)) {

            log.warn("[VNPAY QUERY REJECTED] code={}, message={}",
                    responseCode, response.getMessage());

            // Không dùng phản hồi lỗi truy vấn để cập nhật Payment.
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "VNPay query rejected, responseCode=" + responseCode);
        }
    }

    // Xác minh chữ ký của kết quả truy vấn thành công.
    private void validateSignature(VnpayQueryResponse response) {

        String secureHash = response.getSecureHash();

        if (isBlank(secureHash)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Missing VNPay query signature");
        }

        boolean valid = VnpaySignatureUtils.verifyQueryResponse(
                properties.getSecretKey(), response);

        log.info("[VNPAY QUERY SIGNATURE] valid={}, hashLength={}",
                valid, secureHash.length());

        if (!valid) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Invalid VNPay query signature");
        }
    }

    // Đối chiếu phản hồi với giao dịch trong hệ thống.
    private void validateResponse(
            Payment payment,
            VnpayQueryResponse response) {

        if (!properties.getTmnCode().equals(response.getTmnCode())
                || !payment.getTransactionRef().equals(response.getTransactionRef())
                || !"querydr".equals(response.getCommand())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "VNPay query response mismatch");
        }
    }

    private List<String> getFieldNames(JsonNode json) {
        List<String> fields = new ArrayList<>();
        json.fieldNames().forEachRemaining(fields::add);
        return fields;
    }

    private boolean isBlank(String value) {
        return value == null || value.isBlank();
    }
}