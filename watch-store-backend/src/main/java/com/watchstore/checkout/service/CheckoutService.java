package com.watchstore.checkout.service;

import com.watchstore.checkout.dto.internal.CheckoutAddress;
import com.watchstore.checkout.dto.internal.CheckoutContext;
import com.watchstore.checkout.dto.internal.CheckoutQuote;
import com.watchstore.checkout.dto.internal.CheckoutQuoteItem;
import com.watchstore.checkout.dto.request.CheckoutPreviewRequest;
import com.watchstore.checkout.dto.request.ShippingOptionsRequest;
import com.watchstore.checkout.dto.response.CheckoutPreviewResponse;
import com.watchstore.checkout.dto.response.ShippingOptionResponse;
import com.watchstore.checkout.integration.CheckoutShippingProvider;
import com.watchstore.payment.enums.PaymentMethod;
import com.watchstore.shipping.ghn.service.GhnAddressService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.*;

@Service
@RequiredArgsConstructor
public class CheckoutService {

    private final CheckoutValidationService validationService;
    private final CheckoutQuoteService quoteService;
    private final CheckoutShippingProvider shippingProvider;
    private final GhnAddressService ghnAddressService;

    // ==================== SHIPPING OPTIONS ====================

    // Kiểm tra giỏ hàng, địa chỉ và lấy các dịch vụ vận chuyển phù hợp.
    public List<ShippingOptionResponse> getShippingOptions(UUID userId, ShippingOptionsRequest request) {

        // 1. Xác thực mã địa chỉ và lấy tên tỉnh, huyện, xã từ GHN.
        CheckoutAddress address = ghnAddressService.resolveAddress(request.getAddress());

        // 2. Kiểm tra giỏ hàng, giá bán, số lượng và tồn kho.
        CheckoutContext context = validationService.loadCheckoutContext(
                userId, request.getCartItemIds(), address);

        // 3. Lấy danh sách dịch vụ và phí vận chuyển từ GHN.
        List<ShippingOptionResponse> options = shippingProvider.getShippingOptions(context);

        if (options == null) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Invalid shipping provider response");
        }

        if (options.isEmpty()) {
            throw conflict("No shipping service available for this address");
        }

        // 4. Kiểm tra kết quả trước khi trả về frontend.
        options.forEach(this::validateShippingOption);

        return options;
    }

    // ==================== CHECKOUT PREVIEW ====================

    // Tính tổng tiền Checkout và tạo báo giá có thời hạn.
    public CheckoutPreviewResponse preview(UUID userId, CheckoutPreviewRequest request) {

        // 1. Kiểm tra phương thức thanh toán.
        validatePaymentMethod(request.getPaymentMethod());

        // 2. Xác thực địa chỉ và lấy dữ liệu giỏ hàng hiện tại.
        CheckoutAddress address = ghnAddressService.resolveAddress(request.getAddress());

        CheckoutContext context = validationService.loadCheckoutContext(
                userId, request.getCartItemIds(), address);

        // 3. Xác nhận dịch vụ đã chọn và tính lại phí vận chuyển GHN.
        ShippingOptionResponse shipping = shippingProvider.calculateShipping(
                context, request.getShippingServiceId());

        validateShippingOption(shipping);

        if (!Objects.equals(shipping.getServiceId(), request.getShippingServiceId())) {
            throw conflict("Shipping service is unavailable");
        }

        // 4. Tính tổng tiền sản phẩm, giảm giá và phí vận chuyển.
        BigDecimal subtotal = context.getSubtotal();
        BigDecimal discount = calculateDiscount(context);
        BigDecimal shippingFee = shipping.getFee();
        BigDecimal total = subtotal.subtract(discount).add(shippingFee);

        // 5. Tạo snapshot báo giá gồm sản phẩm, địa chỉ và thanh toán.
        CheckoutQuote quote = CheckoutQuote.builder()
                .userId(userId)
                .address(context.getAddress())
                .shippingServiceId(shipping.getServiceId())
                .paymentMethod(request.getPaymentMethod())
                .items(context.getQuoteItems())
                .subtotal(subtotal)
                .discountAmount(discount)
                .shippingFee(shippingFee)
                .totalAmount(total)
                .build();

        // 6. Lưu báo giá vào Redis và sinh quoteToken.
        String token = quoteService.createQuote(quote);

        // 7. Trả thông tin Checkout và thời hạn báo giá cho frontend.
        return CheckoutPreviewResponse.builder()
                .items(context.getItems())
                .totalItems(context.getTotalItems())
                .totalQuantity(context.getTotalQuantity())
                .subtotal(subtotal)
                .discountAmount(discount)
                .shippingFee(shippingFee)
                .totalAmount(total)
                .purchasable(true)
                .quoteToken(token)
                .expiresAt(quote.getExpiresAt())
                .build();
    }

    // ==================== ORDER QUOTE VALIDATION ====================

    // Kiểm tra báo giá trước khi chuyển sang nghiệp vụ tạo đơn hàng.
    public CheckoutQuote validateQuote(UUID userId, String token) {

        // 1. Lấy báo giá từ Redis, kiểm tra quyền sở hữu và thời hạn.
        CheckoutQuote quote = quoteService.getQuote(token, userId);

        validatePaymentMethod(quote.getPaymentMethod());

        if (quote.getItems() == null || quote.getItems().isEmpty()) {
            throw conflict("Checkout quote has no items");
        }

        // 2. Lấy danh sách CartItem ID từ báo giá đã lưu.
        List<Long> cartItemIds = quote.getItems().stream()
                .map(CheckoutQuoteItem::getCartItemId)
                .toList();

        // 3. Kiểm tra lại giỏ hàng, giá bán và tồn kho hiện tại.
        // Sử dụng snapshot địa chỉ trong quote, không nhận lại từ frontend.
        CheckoutContext current = validationService.loadCheckoutContext(
                userId, cartItemIds, quote.getAddress());

        // 4. Kiểm tra sản phẩm, số lượng và giá bán không bị thay đổi.
        validateQuoteItems(quote.getItems(), current.getQuoteItems());

        if (!sameAmount(quote.getSubtotal(), current.getSubtotal())) {
            throw conflict("Checkout subtotal has changed");
        }

        // 5. Kiểm tra dịch vụ vận chuyển và phí đã được báo giá.
        if (quote.getShippingServiceId() == null || quote.getShippingServiceId() <= 0 ||
                quote.getShippingFee() == null || quote.getShippingFee().signum() < 0) {
            throw conflict("Invalid checkout shipping information");
        }

        // 6. Kiểm tra giảm giá và tính nhất quán của tổng tiền.
        BigDecimal discount = calculateDiscount(current);

        if (!sameAmount(quote.getDiscountAmount(), discount)) {
            throw conflict("Checkout discount has changed");
        }

        BigDecimal expectedTotal = current.getSubtotal()
                .subtract(discount).add(quote.getShippingFee());

        if (!sameAmount(quote.getTotalAmount(), expectedTotal)) {
            throw conflict("Invalid checkout total amount");
        }

        // 7. Kiểm tra lại thời hạn sau khi hoàn tất validation.
        if (quote.getExpiresAt() == null || !quote.getExpiresAt().isAfter(Instant.now())) {
            throw conflict("Checkout quote has expired");
        }

        return quote;
    }

    // PRIVATE HELPERS

    // So sánh sản phẩm trong báo giá với dữ liệu giỏ hàng hiện tại.
    private void validateQuoteItems(List<CheckoutQuoteItem> quoted, List<CheckoutQuoteItem> current) {

        if (quoted.size() != current.size()) {
            throw conflict("Checkout items have changed");
        }

        Map<Long, CheckoutQuoteItem> quotedItems = new HashMap<>();
        quoted.forEach(item -> quotedItems.put(item.getCartItemId(), item));

        for (CheckoutQuoteItem item : current) {
            CheckoutQuoteItem old = quotedItems.get(item.getCartItemId());

            if (old == null ||
                    !Objects.equals(old.getVariantId(), item.getVariantId()) ||
                    !Objects.equals(old.getQuantity(), item.getQuantity()) ||
                    !sameAmount(old.getOriginalPrice(), item.getOriginalPrice()) ||
                    !sameAmount(old.getSalePrice(), item.getSalePrice()) ||
                    !sameAmount(old.getUnitPrice(), item.getUnitPrice()) ||
                    !sameAmount(old.getSubtotal(), item.getSubtotal())) {
                throw conflict("Checkout item price or quantity has changed");
            }
        }
    }

    // Kiểm tra dữ liệu dịch vụ và phí vận chuyển nhận từ GHN.
    private void validateShippingOption(ShippingOptionResponse option) {
        if (option == null || option.getServiceId() == null ||
                option.getServiceId() <= 0 ||
                option.getFee() == null || option.getFee().signum() < 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY, "Invalid shipping provider response");
        }
    }

    // Chỉ chấp nhận các phương thức thanh toán được hỗ trợ.
    private void validatePaymentMethod(PaymentMethod method) {
        if (method != PaymentMethod.COD && method != PaymentMethod.VNPAY) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid payment method");
        }
    }

    // Tính giảm giá; mở rộng khi triển khai PromotionService hoặc VoucherService.
    private BigDecimal calculateDiscount(CheckoutContext context) {
        return BigDecimal.ZERO;
    }

    // So sánh giá trị tiền, không phụ thuộc số chữ số thập phân.
    private boolean sameAmount(BigDecimal first, BigDecimal second) {
        if (first == null || second == null) return first == second;
        return first.compareTo(second) == 0;
    }

    private ResponseStatusException conflict(String message) {
        return new ResponseStatusException(HttpStatus.CONFLICT, message);
    }
}