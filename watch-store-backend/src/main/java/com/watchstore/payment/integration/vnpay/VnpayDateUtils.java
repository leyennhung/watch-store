package com.watchstore.payment.integration.vnpay;

import com.watchstore.payment.entity.Payment;

import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;

public final class VnpayDateUtils {

    private static final ZoneId ZONE_ID = ZoneId.of("Asia/Ho_Chi_Minh");
    private static final DateTimeFormatter FORMATTER =
            DateTimeFormatter.ofPattern("yyyyMMddHHmmss");

    private VnpayDateUtils() {}

    // Lấy thời gian hiện tại theo múi giờ Việt Nam.
    public static LocalDateTime now() {
        return LocalDateTime.now(ZONE_ID);
    }

    // Chuyển thời gian sang định dạng VNPay.
    public static String format(LocalDateTime dateTime) {
        if (dateTime == null) {
            throw new IllegalStateException("VNPay date is required");
        }

        return dateTime.format(FORMATTER);
    }

    // Lấy ngày tạo giao dịch ban đầu, hỗ trợ dữ liệu Payment cũ.
    public static String getTransactionDate(Payment payment) {
        if (payment == null) {
            throw new IllegalStateException("Payment is required");
        }

        String createDate = payment.getVnpCreateDate();

        if (createDate != null && !createDate.isBlank()) {
            if (!createDate.matches("[0-9]{14}")) {
                throw new IllegalStateException("Invalid VNPay create date");
            }

            return createDate;
        }

        return format(payment.getCreatedAt());
    }
}