package com.watchstore.order.service;

import com.watchstore.cart.entity.Cart;
import com.watchstore.cart.entity.CartItem;
import com.watchstore.cart.repository.CartRepository;
import com.watchstore.checkout.dto.internal.CheckoutAddress;
import com.watchstore.checkout.dto.internal.CheckoutQuote;
import com.watchstore.checkout.dto.internal.CheckoutQuoteItem;
import com.watchstore.inventory.service.InventoryService;
import com.watchstore.order.entity.Order;
import com.watchstore.order.enums.OrderStatus;
import com.watchstore.order.mapper.OrderMapper;
import com.watchstore.order.dto.response.CreateOrderResponse;
import com.watchstore.order.repository.OrderRepository;
import com.watchstore.payment.config.PaymentProperties;
import com.watchstore.payment.entity.Payment;
import com.watchstore.payment.enums.PaymentMethod;
import com.watchstore.payment.enums.PaymentStatus;
import com.watchstore.payment.repository.PaymentRepository;
import com.watchstore.product.entity.ProductVariant;
import com.watchstore.product.enums.ProductStatus;
import com.watchstore.product.repository.ProductVariantRepository;
import com.watchstore.user.entity.User;
import com.watchstore.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class OrderTransactionService {

    private static final ZoneId ZONE_ID =
            ZoneId.of("Asia/Ho_Chi_Minh");

    private final UserRepository userRepository;
    private final CartRepository cartRepository;
    private final ProductVariantRepository variantRepository;
    private final OrderRepository orderRepository;
    private final PaymentRepository paymentRepository;
    private final PaymentProperties paymentProperties;
    private final InventoryService inventoryService;
    private final OrderStatusService orderStatusService;
    private final OrderMapper orderMapper;

    // Tạo đơn hàng và giữ tồn kho trong cùng transaction.
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public CreateOrderResponse createOrder(
            UUID userId,
            CheckoutQuote quote,
            String idempotencyKey,
            String requestHash,
            String note) {

        // 1. Khóa user để đồng bộ các request đặt hàng cùng tài khoản.
        User user = userRepository.findByIdForUpdate(userId)
                .orElseThrow(() -> notFound("User not found"));

        // 2. Kiểm tra idempotency lần nữa sau khi đã khóa user.
        Optional<Order> existingOrder = orderRepository
                .findByUser_IdAndIdempotencyKey(userId, idempotencyKey);

        if (existingOrder.isPresent()) {
            Order existing = existingOrder.get();

            validateRequestHash(existing, requestHash);

            return orderMapper.toCreateResponse(existing);
        }

        // 3. Kiểm tra báo giá trước khi xử lý.
        validateQuote(userId, quote);

        // 4. Khóa giỏ hàng của khách hàng.
        Cart cart = cartRepository.findByUserIdForUpdate(userId)
                .orElseThrow(() -> conflict("Cart no longer exists"));

        Map<Long, CartItem> cartItems = cart.getItems().stream()
                .collect(Collectors.toMap(
                        CartItem::getId,
                        Function.identity()
                ));

        // 5. Khóa các variant theo thứ tự ID tăng dần.
        Map<Long, ProductVariant> variants = lockVariants(
                quote.getItems());

        // 6. Kiểm tra lại giỏ hàng, giá bán và tồn kho.
        validateCartItems(quote, cartItems, variants);

        // 7. Tạo đơn hàng từ snapshot địa chỉ và báo giá.
        Order order = buildOrder(user, quote, idempotencyKey, requestHash, note);

        // 8. Tạo snapshot từng dòng sản phẩm.
        for (CheckoutQuoteItem quoteItem : quote.getItems()) {

            CartItem cartItem = cartItems.get(
                    quoteItem.getCartItemId());

            ProductVariant variant = variants.get(
                    quoteItem.getVariantId());

            order.addItem(orderMapper.toOrderItem(
                    cartItem, variant, quoteItem));
        }

        // Kiểm tra báo giá chưa hết hạn trong thời gian chờ lock.
        validateQuote(userId, quote);

        // 9. Lưu Order và OrderItem trước khi giữ tồn kho.
        Order savedOrder = orderRepository.saveAndFlush(order);

        // 10. Giữ tồn kho theo từng variant.
        inventoryService.reserveStock(savedOrder.getId(), user);

        // 11. Khởi tạo bản ghi thanh toán.
        createPayment(savedOrder);

        // 12. Ghi nhận lịch sử trạng thái ban đầu.
        orderStatusService.recordCreated(savedOrder, user);

        // 13. Chỉ xóa những cart item đã được đặt hàng.
        Set<Long> purchasedItemIds = quote.getItems().stream()
                .map(CheckoutQuoteItem::getCartItemId)
                .collect(Collectors.toSet());

        cart.getItems().removeIf(
                item -> purchasedItemIds.contains(item.getId()));

        cartRepository.save(cart);

        // 14. Trả kết quả. Transaction sẽ commit khi method kết thúc.
        return orderMapper.toCreateResponse(savedOrder);
    }

    // Khóa variant theo thứ tự cố định để giảm nguy cơ deadlock.
    private Map<Long, ProductVariant> lockVariants(
            List<CheckoutQuoteItem> items) {

        Set<Long> variantIds = items.stream()
                .map(CheckoutQuoteItem::getVariantId)
                .collect(Collectors.toCollection(TreeSet::new));

        Map<Long, ProductVariant> variants = new HashMap<>();

        for (Long variantId : variantIds) {

            ProductVariant variant = variantRepository
                    .findByIdForUpdate(variantId)
                    .orElseThrow(() ->
                            conflict("Product variant no longer exists"));

            variants.put(variantId, variant);
        }

        return variants;
    }

    // Kiểm tra chủ sở hữu, thời hạn và tính hợp lệ của báo giá.
    private void validateQuote(UUID userId, CheckoutQuote quote) {

        if (quote == null
                || !Objects.equals(userId, quote.getUserId())
                || quote.getExpiresAt() == null
                || !quote.getExpiresAt().isAfter(Instant.now())) {

            throw conflict("Checkout quote is invalid or expired");
        }

        if (quote.getAddress() == null
                || quote.getItems() == null
                || quote.getItems().isEmpty()) {

            throw conflict("Checkout quote is incomplete");
        }

        if (quote.getPaymentMethod() != PaymentMethod.COD && quote.getPaymentMethod() != PaymentMethod.VNPAY) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid payment method");
        }

        if (quote.getShippingServiceId() == null
                || quote.getShippingServiceId() <= 0) {

            throw conflict("Invalid shipping service");
        }

        if (!isNonNegative(quote.getSubtotal())
                || !isNonNegative(quote.getDiscountAmount())
                || !isNonNegative(quote.getShippingFee())
                || !isNonNegative(quote.getTotalAmount())) {

            throw conflict("Invalid checkout amount");
        }

        // Chưa triển khai voucher nên discount phải bằng 0.
        if (quote.getDiscountAmount().signum() != 0) {
            throw conflict("Checkout discount has changed");
        }

        BigDecimal expectedTotal = quote.getSubtotal()
                .subtract(quote.getDiscountAmount())
                .add(quote.getShippingFee());

        if (!sameAmount(expectedTotal, quote.getTotalAmount())) {
            throw conflict("Checkout total amount is invalid");
        }
    }

    // Kiểm tra dữ liệu thực tế với snapshot đã lưu trong Redis.
    private void validateCartItems(
            CheckoutQuote quote,
            Map<Long, CartItem> cartItems,
            Map<Long, ProductVariant> variants) {

        BigDecimal subtotal = BigDecimal.ZERO;
        long totalQuantity = 0;

        Set<Long> usedCartItemIds = new HashSet<>();
        Set<Long> usedVariantIds = new HashSet<>();

        for (CheckoutQuoteItem quoteItem : quote.getItems()) {

            if (!usedCartItemIds.add(quoteItem.getCartItemId())
                    || !usedVariantIds.add(quoteItem.getVariantId())) {

                throw conflict("Duplicate checkout item");
            }

            CartItem cartItem = cartItems.get(
                    quoteItem.getCartItemId());

            ProductVariant variant = variants.get(
                    quoteItem.getVariantId());

            // Kiểm tra cart item còn tồn tại và đúng variant.
            if (cartItem == null || variant == null
                    || !Objects.equals(
                    cartItem.getVariant().getId(),
                    quoteItem.getVariantId())) {

                throw conflict("Cart items have changed");
            }

            // Kiểm tra số lượng chưa bị thay đổi.
            Integer quantity = quoteItem.getQuantity();

            if (quantity == null || quantity <= 0
                    || !Objects.equals(
                    cartItem.getQuantity(), quantity)) {

                throw conflict("Cart item quantity has changed");
            }

            // Kiểm tra trạng thái sản phẩm và phiên bản.
            if (variant.getStatus() != ProductStatus.ACTIVE
                    || variant.getProduct().getStatus()
                    != ProductStatus.ACTIVE) {

                throw conflict("Product is no longer available");
            }

            // Kiểm tra tồn kho khả dụng sau khi đã khóa variant.
            if (variant.getAvailableQuantity() < quantity) {
                throw conflict(
                        "Insufficient stock for SKU: " + variant.getSku());
            }

            // Kiểm tra tính hợp lệ của giá hiện tại.
            BigDecimal originalPrice = variant.getOriginalPrice();
            BigDecimal salePrice = variant.getSalePrice();

            if (!isNonNegative(originalPrice)
                    || (salePrice != null
                    && (salePrice.signum() < 0
                    || salePrice.compareTo(originalPrice) > 0))) {

                throw conflict("Invalid product price");
            }

            // Kiểm tra giá hiện tại với báo giá.
            if (!sameAmount(originalPrice, quoteItem.getOriginalPrice())
                    || !sameAmount(salePrice, quoteItem.getSalePrice())
                    || !sameAmount(
                    variant.getEffectivePrice(),
                    quoteItem.getUnitPrice())) {

                throw conflict("Product price has changed");
            }

            BigDecimal itemSubtotal = variant.getEffectivePrice()
                    .multiply(BigDecimal.valueOf(quantity));

            if (!sameAmount(itemSubtotal, quoteItem.getSubtotal())) {
                throw conflict("Checkout item subtotal is invalid");
            }

            subtotal = subtotal.add(itemSubtotal);
            totalQuantity += quantity;
        }

        // Giới hạn số lượng theo quy cách đóng gói hiện tại.
        if (totalQuantity > 5) {
            throw conflict("Maximum 5 watches per order");
        }

        if (!sameAmount(subtotal, quote.getSubtotal())) {
            throw conflict("Checkout subtotal has changed");
        }
    }

    // Tạo Order từ thông tin báo giá đã được xác thực.
    private Order buildOrder(User user, CheckoutQuote quote, String idempotencyKey, String requestHash, String note) {
        CheckoutAddress address = quote.getAddress();
        boolean isOnlinePayment =
                quote.getPaymentMethod() == PaymentMethod.VNPAY;

        OrderStatus initialStatus = isOnlinePayment
                ? OrderStatus.PENDING_PAYMENT
                : OrderStatus.PENDING_CONFIRMATION;

        PaymentStatus initialPaymentStatus = isOnlinePayment
                ? PaymentStatus.PENDING
                : PaymentStatus.UNPAID;

        LocalDateTime expiresAt = isOnlinePayment
                ? LocalDateTime.now(ZONE_ID)
                .plus(paymentProperties.getExpiration())
                : null;

        return Order.builder()
                .orderCode(generateOrderCode())
                .user(user)
                .idempotencyKey(idempotencyKey)
                .requestHash(requestHash)
                .status(initialStatus)
                .paymentMethod(quote.getPaymentMethod())
                .paymentStatus(initialPaymentStatus)

                // Snapshot địa chỉ nhận hàng.
                .recipientName(address.getRecipientName())
                .recipientPhone(address.getRecipientPhone())
                .recipientEmail(address.getRecipientEmail())
                .provinceId(address.getProvinceId())
                .provinceName(address.getProvinceName())
                .districtId(address.getDistrictId())
                .districtName(address.getDistrictName())
                .wardCode(address.getWardCode())
                .wardName(address.getWardName())
                .addressDetail(address.getAddressDetail())

                // Snapshot giá trị đơn hàng.
                .subtotal(quote.getSubtotal())
                .discountAmount(quote.getDiscountAmount())
                .shippingFee(quote.getShippingFee())
                .totalAmount(quote.getTotalAmount())
                .shippingServiceId(quote.getShippingServiceId())

                .customerNote(note)
                .expiresAt(expiresAt)
                .build();
    }

    // Khởi tạo bản ghi thanh toán COD hoặc VNPay.
    private void createPayment(Order order) {

        String transactionRef = UUID.randomUUID()
                .toString()
                .replace("-", "")
                .toUpperCase(Locale.ROOT);

        Payment payment = Payment.builder()
                .order(order)
                .paymentMethod(order.getPaymentMethod())
                .status(order.getPaymentStatus())
                .amount(order.getTotalAmount())
                .refundedAmount(BigDecimal.ZERO)
                .currency("VND")
                .transactionRef(transactionRef)
                .expiresAt(order.getExpiresAt())
                .build();

        paymentRepository.save(payment);
    }

    // Sinh mã đơn hàng không phụ thuộc vào COUNT trong database.
    private String generateOrderCode() {

        String date = LocalDate.now(ZONE_ID)
                .format(DateTimeFormatter.BASIC_ISO_DATE);

        String suffix = UUID.randomUUID().toString()
                .replace("-", "")
                .toUpperCase(Locale.ROOT);

        return "ORD-" + date + "-" + suffix;
    }

    private void validateRequestHash(Order order, String requestHash) {

        if (!Objects.equals(order.getRequestHash(), requestHash)) {
            throw conflict(
                    "Idempotency key was used with a different request");
        }
    }

    private boolean sameAmount(BigDecimal first, BigDecimal second) {

        if (first == null || second == null) {
            return first == second;
        }

        return first.compareTo(second) == 0;
    }

    private boolean isNonNegative(BigDecimal value) {
        return value != null && value.signum() >= 0;
    }

    private ResponseStatusException conflict(String message) {
        return new ResponseStatusException(HttpStatus.CONFLICT, message);
    }

    private ResponseStatusException notFound(String message) {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, message);
    }
}