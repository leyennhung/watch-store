package com.watchstore.checkout.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.watchstore.checkout.config.CheckoutProperties;
import com.watchstore.checkout.dto.internal.CheckoutQuote;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataAccessException;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CheckoutQuoteService {

    private static final String KEY_PREFIX = "checkout:quote:v2:";
    private static final SecureRandom RANDOM = new SecureRandom();

    private final StringRedisTemplate redisTemplate;
    private final ObjectMapper objectMapper;
    private final CheckoutProperties properties;

    // ==================== QUOTE MANAGEMENT ====================

    // Tạo token và lưu snapshot báo giá vào Redis theo thời hạn cấu hình.
    public String createQuote(CheckoutQuote quote) {

        // 1. Kiểm tra dữ liệu báo giá và thời hạn cấu hình.
        if (quote == null || quote.getUserId() == null ||
                quote.getAddress() == null ||
                quote.getItems() == null || quote.getItems().isEmpty()) {
            throw new IllegalArgumentException("Invalid checkout quote");
        }

        Duration ttl = properties.getQuoteTtl();

        if (ttl == null || ttl.isZero() || ttl.isNegative()) {
            throw new IllegalStateException("Invalid checkout quote TTL");
        }

        // 2. Thiết lập thời điểm tạo và hết hạn báo giá.
        Instant now = Instant.now();
        quote.setCreatedAt(now);
        quote.setExpiresAt(now.plus(ttl));

        // 3. Sinh token ngẫu nhiên và chuyển báo giá thành JSON.
        String token = generateToken();
        String json = serialize(quote);

        // 4. Lưu báo giá vào Redis, tự động hết hạn theo TTL.
        try {
            redisTemplate.opsForValue().set(KEY_PREFIX + token, json, ttl);
        } catch (DataAccessException e) {
            throw quoteUnavailable(e);
        }

        return token;
    }

    // Lấy báo giá và kiểm tra token, quyền sở hữu, thời hạn.
    public CheckoutQuote getQuote(String token, UUID userId) {

        // 1. Kiểm tra định dạng token và thông tin khách hàng.
        validateToken(token);
        if (userId == null) throw invalidQuote();

        // 2. Lấy dữ liệu báo giá từ Redis.
        String json;

        try {
            json = redisTemplate.opsForValue().get(KEY_PREFIX + token);
        } catch (DataAccessException e) {
            throw quoteUnavailable(e);
        }

        if (json == null) throw invalidQuote();

        // 3. Chuyển JSON thành đối tượng CheckoutQuote.
        CheckoutQuote quote = deserialize(json);

        // 4. Kiểm tra quyền sở hữu và thời hạn báo giá.
        if (quote == null || !userId.equals(quote.getUserId()) ||
                quote.getExpiresAt() == null ||
                !quote.getExpiresAt().isAfter(Instant.now())) {
            throw invalidQuote();
        }

        // 5. Kiểm tra dữ liệu snapshot cần thiết để tạo đơn.
        if (quote.getAddress() == null ||
                quote.getItems() == null || quote.getItems().isEmpty()) {
            throw invalidQuote();
        }

        return quote;
    }

    // ==================== PRIVATE HELPERS ====================

    // Sinh token ngẫu nhiên 256 bit, không chứa thông tin khách hàng.
    private String generateToken() {
        byte[] bytes = new byte[32];
        RANDOM.nextBytes(bytes);

        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    // Kiểm tra định dạng token trước khi truy vấn Redis.
    private void validateToken(String token) {
        if (token == null || !token.matches("[A-Za-z0-9_-]{43}")) {
            throw invalidQuote();
        }
    }

    // Chuyển CheckoutQuote thành JSON để lưu Redis.
    private String serialize(CheckoutQuote quote) {
        try {
            return objectMapper.writeValueAsString(quote);
        } catch (JsonProcessingException e) {
            throw new IllegalStateException("Could not serialize checkout quote", e);
        }
    }

    // Chuyển JSON từ Redis thành CheckoutQuote.
    private CheckoutQuote deserialize(String json) {
        try {
            return objectMapper.readValue(json, CheckoutQuote.class);
        } catch (JsonProcessingException e) {
            throw new IllegalStateException("Could not deserialize checkout quote", e);
        }
    }

    // ==================== EXCEPTION HELPERS ====================

    // Báo giá không tồn tại, không hợp lệ hoặc đã hết hạn.
    private ResponseStatusException invalidQuote() {
        return new ResponseStatusException(
                HttpStatus.CONFLICT, "Checkout quote is invalid or expired");
    }

    // Redis không khả dụng, yêu cầu khách hàng thử lại sau.
    private ResponseStatusException quoteUnavailable(Throwable cause) {
        return new ResponseStatusException(
                HttpStatus.SERVICE_UNAVAILABLE, "Checkout quote service is unavailable", cause);
    }
}