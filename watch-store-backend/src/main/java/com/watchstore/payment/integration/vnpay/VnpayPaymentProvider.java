package com.watchstore.payment.integration.vnpay;

import com.watchstore.payment.config.VnpayProperties;
import com.watchstore.payment.entity.Payment;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.Map;

@Slf4j
@Component
@RequiredArgsConstructor
public class VnpayPaymentProvider {
    private static final ZoneId ZONE_ID = ZoneId.of("Asia/Ho_Chi_Minh");
    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("yyyyMMddHHmmss");
    private final VnpayProperties properties;

    // Tạo URL thanh toán từ thông tin Payment đã lưu.
    public String createPaymentUrl(Payment payment, String ipAddress) {
        validateConfig();
        LocalDateTime now = LocalDateTime.now(ZONE_ID);
        if (payment.getExpiresAt() == null || !payment.getExpiresAt().isAfter(now)) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Payment has expired");
        }

        String amount = payment.getAmount()
                .multiply(BigDecimal.valueOf(100))
                .toBigIntegerExact()
                .toString();

        if (!amount.matches("^[0-9]{1,12}$")
                || payment.getAmount().signum() <= 0) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid VNPay amount");
        }

        Map<String, String> params = new HashMap<>();

        params.put("vnp_Version", properties.getVersion());
        params.put("vnp_Command", properties.getCommand());
        params.put("vnp_TmnCode", properties.getTmnCode());
        params.put("vnp_CurrCode", properties.getCurrency());
        params.put("vnp_Locale", properties.getLocale());
        params.put("vnp_OrderType", properties.getOrderType());
        params.put("vnp_Amount", amount);
        params.put("vnp_TxnRef", payment.getTransactionRef());
        params.put("vnp_OrderInfo", "Thanh toan don hang " + payment.getTransactionRef());
        params.put("vnp_ReturnUrl", properties.getReturnUrl());
        params.put("vnp_IpAddr", ipAddress);
        params.put("vnp_CreateDate", payment.getCreatedAt().format(DATE_FORMATTER));
        params.put("vnp_ExpireDate", payment.getExpiresAt().format(DATE_FORMATTER));
        log.info("[VNPAY CREATE] ref={}, createDate={}, expireDate={}",
                payment.getTransactionRef(),
                params.get("vnp_CreateDate"),
                params.get("vnp_ExpireDate"));
        log.info("[VNPAY CREATE] ref={}, now={}, createdAt={}, expiresAt={}, createDate={}, expireDate={}",
                payment.getTransactionRef(),
                LocalDateTime.now(ZONE_ID),
                payment.getCreatedAt(),
                payment.getExpiresAt(),
                params.get("vnp_CreateDate"),
                params.get("vnp_ExpireDate"));
        String query = VnpaySignatureUtils.buildQuery(params);
        String signature = VnpaySignatureUtils.sign(properties.getSecretKey(), query);
        return properties.getPayUrl() + "?" + query + "&vnp_SecureHash=" + signature;
    }

    // Xác thực dữ liệu callback.
    public boolean verifyCallback(Map<String, String> params) {
        validateConfig();
        return properties.getTmnCode().equals(params.get("vnp_TmnCode"))
                && VnpaySignatureUtils.verify(properties.getSecretKey(), params);
    }

    // Kiểm tra cấu hình VNPay.
    public void validateConfig() {

        if (isBlank(properties.getTmnCode())
                || isBlank(properties.getSecretKey())
                || isBlank(properties.getPayUrl())
                || isBlank(properties.getReturnUrl())
                || isBlank(properties.getFrontendResultUrl())) {

            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "VNPay configuration is unavailable");
        }
    }

    private boolean isBlank(String value) {
        return value == null || value.isBlank();
    }
}
