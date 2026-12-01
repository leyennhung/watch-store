package com.watchstore.order.service;

import com.watchstore.checkout.dto.internal.CheckoutQuote;
import com.watchstore.checkout.service.CheckoutQuoteService;
import com.watchstore.order.dto.request.CreateOrderRequest;
import com.watchstore.order.dto.response.CreateOrderResponse;
import com.watchstore.order.entity.Order;
import com.watchstore.order.enums.OrderStatus;
import com.watchstore.order.mapper.OrderMapper;
import com.watchstore.order.repository.OrderRepository;
import com.watchstore.payment.dto.response.PaymentResponse;
import com.watchstore.payment.enums.PaymentMethod;
import com.watchstore.payment.enums.PaymentStatus;
import com.watchstore.payment.service.PaymentService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.HexFormat;
import java.util.Objects;
import java.util.Optional;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class OrderService {

    private final OrderRepository orderRepository;
    private final CheckoutQuoteService checkoutQuoteService;
    private final OrderTransactionService orderTransactionService;
    private final OrderMapper orderMapper;
    private final PaymentService paymentService;

    // Điều phối nghiệp vụ tạo đơn hàng.
    public CreateOrderResponse createOrder(UUID userId, String idempotencyKey,
                                           CreateOrderRequest request, String ipAddress) {

        // 1. Kiểm tra và chuẩn hóa request.
        String key = normalizeIdempotencyKey(idempotencyKey);
        String note = normalizeNote(request.getNote());
        String requestHash = generateRequestHash(request.getQuoteToken(), note);

        // 2. Kiểm tra đơn hàng đã được tạo trước đó.
        Optional<Order> existingOrder = orderRepository.findByUser_IdAndIdempotencyKey(userId, key);

        if (existingOrder.isPresent()) {
            return handleExistingOrder(existingOrder.get(), requestHash, userId, ipAddress);
        }

        // 3. Đọc báo giá từ Redis và xác thực chủ sở hữu.
        CheckoutQuote quote;

        try {
            quote = checkoutQuoteService.getQuote(request.getQuoteToken(), userId);
        } catch (ResponseStatusException e) {

            // Kiểm tra request đồng thời có tạo đơn thành công hay chưa.
            Optional<Order> completedOrder = orderRepository.findByUser_IdAndIdempotencyKey(userId, key);

            if (completedOrder.isPresent()) {
                return handleExistingOrder(completedOrder.get(), requestHash, userId, ipAddress);
            }

            throw e;
        }

        // 4. Kiểm tra cấu hình VNPay trước khi tạo đơn và giữ hàng.
        if (quote.getPaymentMethod() == PaymentMethod.VNPAY) {
            paymentService.validateConfiguration();
        }

        // 5. Tạo đơn hàng, snapshot và giữ tồn kho trong transaction.
        CreateOrderResponse response = orderTransactionService.createOrder(
                userId, quote, key, requestHash, note);

        // 6. Bổ sung URL thanh toán sau khi transaction đã commit.
        return attachPaymentUrl(userId, response, ipAddress);
    }

    // Bổ sung URL thanh toán cho đơn VNPay đang chờ thanh toán.
    private CreateOrderResponse attachPaymentUrl(UUID userId, CreateOrderResponse response, String ipAddress) {
        if (response.getPaymentMethod() != PaymentMethod.VNPAY
                || response.getStatus() != OrderStatus.PENDING_PAYMENT
                || response.getPaymentStatus() != PaymentStatus.PENDING) {
            return response;
        }

        try {
            PaymentResponse payment = paymentService.getPaymentUrl(
                    userId, response.getOrderId(), ipAddress);

            return response.toBuilder()
                    .paymentUrl(payment.getPaymentUrl())
                    .build();

        } catch (ResponseStatusException e) {

            // Đơn hàng đã được tạo, client có thể gọi lại Payment API.
            log.warn("Cannot generate payment URL for order {}: {}",
                    response.getOrderId(), e.getReason());

            return response;
        }
    }

    // Xử lý request gửi lại bằng Idempotency-Key đã sử dụng.
    private CreateOrderResponse handleExistingOrder(Order order, String requestHash,
                                                    UUID userId, String ipAddress) {

        if (!Objects.equals(order.getRequestHash(), requestHash)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Idempotency key was used with a different request");
        }

        CreateOrderResponse response = orderMapper.toCreateResponse(order);

        return attachPaymentUrl(userId, response, ipAddress);
    }

    // Kiểm tra Idempotency-Key do client gửi lên.
    private String normalizeIdempotencyKey(String key) {

        if (key == null || !key.matches("^[A-Za-z0-9_-]{1,100}$")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Invalid Idempotency-Key");
        }

        return key;
    }

    // Chuẩn hóa ghi chú trước khi tạo hash và lưu database.
    private String normalizeNote(String note) {
        return note == null || note.isBlank() ? null : note.trim();
    }

    // Tạo SHA-256 hash đại diện cho nội dung request.
    private String generateRequestHash(String quoteToken, String note) {

        String payload = quoteToken + "\n" + (note == null ? "" : note);

        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(payload.getBytes(StandardCharsets.UTF_8));

            return HexFormat.of().formatHex(hash);

        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("Cannot generate order request hash", e);
        }
    }
}