package com.watchstore.checkout.service;

import com.watchstore.cart.dto.response.CartItemResponse;
import com.watchstore.cart.entity.Cart;
import com.watchstore.cart.entity.CartItem;
import com.watchstore.cart.mapper.CartMapper;
import com.watchstore.cart.repository.CartRepository;
import com.watchstore.checkout.dto.internal.CheckoutAddress;
import com.watchstore.checkout.dto.internal.CheckoutContext;
import com.watchstore.checkout.dto.internal.CheckoutQuoteItem;
import com.watchstore.product.entity.ProductVariant;
import com.watchstore.product.enums.ProductStatus;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.*;

@Service
@RequiredArgsConstructor
public class CheckoutValidationService {

    private final CartRepository cartRepository;
    private final CartMapper cartMapper;

    // ==================== CHECKOUT VALIDATION ====================

    // Kiểm tra giỏ hàng, địa chỉ, giá bán, tồn kho và tạo snapshot Checkout.
    @Transactional(readOnly = true)
    public CheckoutContext loadCheckoutContext(UUID userId, List<Long> cartItemIds, CheckoutAddress address) {

        // 1. Kiểm tra danh sách sản phẩm và thông tin địa chỉ.
        List<Long> ids = normalizeCartItemIds(cartItemIds);
        validateAddress(address);

        // 2. Lấy giỏ hàng thuộc khách hàng hiện tại.
        Cart cart = cartRepository.findByUser_Id(userId)
                .orElseThrow(() -> notFound("Cart not found"));

        Map<Long, CartItem> cartItems = new HashMap<>();
        cart.getItems().forEach(item -> cartItems.put(item.getId(), item));

        List<CartItemResponse> items = new ArrayList<>();
        List<CheckoutQuoteItem> quoteItems = new ArrayList<>();
        BigDecimal subtotal = BigDecimal.ZERO;
        int totalQuantity = 0;

        // 3. Kiểm tra từng dòng hàng, tồn kho và tính giá bán hiện tại.
        for (Long id : ids) {
            CartItem item = cartItems.get(id);
            if (item == null) throw notFound("Cart item not found: " + id);

            validateCartItem(item);
            CheckoutQuoteItem quoteItem = toQuoteItem(item);

            items.add(cartMapper.toItemResponse(item));
            quoteItems.add(quoteItem);

            subtotal = subtotal.add(quoteItem.getSubtotal());
            totalQuantity = Math.addExact(totalQuantity, item.getQuantity());
        }

        // 4. Trả snapshot Checkout, không truyền Entity ra ngoài transaction.
        return CheckoutContext.builder()
                .userId(userId)
                .address(address)
                .items(items)
                .quoteItems(quoteItems)
                .totalItems(items.size())
                .totalQuantity(totalQuantity)
                .subtotal(subtotal)
                .build();
    }

    // ==================== PRIVATE HELPERS ====================

    // Kiểm tra danh sách ID không rỗng, không trùng và sắp xếp ổn định.
    private List<Long> normalizeCartItemIds(List<Long> ids) {
        if (ids == null || ids.isEmpty() || ids.size() > 100) {
            throw badRequest("Invalid cart item list");
        }

        Set<Long> unique = new TreeSet<>();

        for (Long id : ids) {
            if (id == null || id <= 0) throw badRequest("Invalid cart item ID");
            if (!unique.add(id)) throw badRequest("Duplicate cart item ID: " + id);
        }

        return new ArrayList<>(unique);
    }

    // Kiểm tra trạng thái sản phẩm, variant, số lượng, tồn kho và giá bán.
    private void validateCartItem(CartItem item) {
        ProductVariant variant = item.getVariant();

        if (variant.getProduct().getStatus() != ProductStatus.ACTIVE) {
            throw conflict("Product is unavailable: " + variant.getProduct().getName());
        }

        if (variant.getStatus() != ProductStatus.ACTIVE) {
            throw conflict("Variant is unavailable: " + variant.getSku());
        }

        Integer quantity = item.getQuantity();

        if (quantity == null || quantity <= 0) {
            throw conflict("Invalid cart item quantity");
        }

        if (variant.getAvailableQuantity() < quantity) {
            throw conflict("Insufficient stock: " + variant.getSku());
        }

        BigDecimal originalPrice = variant.getOriginalPrice();
        BigDecimal salePrice = variant.getSalePrice();

        if (originalPrice == null || originalPrice.signum() < 0 ||
                (salePrice != null && (salePrice.signum() < 0 ||
                        salePrice.compareTo(originalPrice) > 0))) {
            throw conflict("Invalid product price: " + variant.getSku());
        }
    }

    // Kiểm tra tính đầy đủ của snapshot địa chỉ đã được chuẩn hóa.
    // Không truy vấn database hoặc gọi GHN tại đây.
    private void validateAddress(CheckoutAddress address) {
        if (address == null) throw badRequest("Shipping address is required");

        if (address.getProvinceId() == null || address.getProvinceId() <= 0 ||
                address.getDistrictId() == null || address.getDistrictId() <= 0 ||
                isBlank(address.getWardCode()) ||
                isBlank(address.getRecipientName()) ||
                isBlank(address.getRecipientPhone()) ||
                isBlank(address.getProvinceName()) ||
                isBlank(address.getDistrictName()) ||
                isBlank(address.getWardName()) ||
                isBlank(address.getAddressDetail())) {
            throw badRequest("Shipping address is incomplete");
        }
    }

    // Tạo snapshot sản phẩm, giá bán và số lượng để lưu trong báo giá.
    private CheckoutQuoteItem toQuoteItem(CartItem item) {
        ProductVariant variant = item.getVariant();
        BigDecimal unitPrice = variant.getEffectivePrice();

        return CheckoutQuoteItem.builder()
                .cartItemId(item.getId())
                .variantId(variant.getId())
                .quantity(item.getQuantity())
                .originalPrice(variant.getOriginalPrice())
                .salePrice(variant.getSalePrice())
                .unitPrice(unitPrice)
                .subtotal(unitPrice.multiply(BigDecimal.valueOf(item.getQuantity())))
                .build();
    }

    // Kiểm tra chuỗi null, rỗng hoặc chỉ chứa khoảng trắng.
    private boolean isBlank(String value) {
        return value == null || value.isBlank();
    }

    // ==================== EXCEPTION HELPERS ====================

    private ResponseStatusException badRequest(String message) {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, message);
    }

    private ResponseStatusException notFound(String message) {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, message);
    }

    private ResponseStatusException conflict(String message) {
        return new ResponseStatusException(HttpStatus.CONFLICT, message);
    }
}