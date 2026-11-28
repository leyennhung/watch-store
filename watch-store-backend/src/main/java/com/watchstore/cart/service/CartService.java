
package com.watchstore.cart.service;

import com.watchstore.cart.dto.request.AddCartItemRequest;
import com.watchstore.cart.dto.request.UpdateCartItemRequest;
import com.watchstore.cart.dto.response.CartResponse;
import com.watchstore.cart.entity.Cart;
import com.watchstore.cart.entity.CartItem;
import com.watchstore.cart.mapper.CartMapper;
import com.watchstore.cart.repository.CartRepository;

import com.watchstore.product.entity.ProductVariant;
import com.watchstore.product.enums.ProductStatus;
import com.watchstore.product.repository.ProductVariantRepository;

import com.watchstore.user.entity.User;
import com.watchstore.user.repository.UserRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CartService {

    private final CartRepository cartRepository;
    private final ProductVariantRepository productVariantRepository;
    private final UserRepository userRepository;
    private final CartMapper cartMapper;

    // LẤY GIỎ HÀNG
    @Transactional(readOnly = true)
    public CartResponse getCart(UUID userId) {

        return cartRepository.findByUser_Id(userId)
                .map(cartMapper::toResponse)
                .orElseGet(this::emptyCart);
    }

    // THÊM SẢN PHẨM VÀO GIỎ HÀNG
    @Transactional
    public CartResponse addItem(UUID userId, AddCartItemRequest request) {
        validateQuantity(request.getQuantity());
        validateVariantId(request.getVariantId());

        // Khóa User và Cart để tránh cập nhật đồng thời
        Cart cart = getOrCreateCartForUpdate(userId);
        ProductVariant variant = findVariant(request.getVariantId());
        // Kiểm tra variant đã tồn tại trong giỏ chưa
        CartItem existingItem = findItemByVariantId(cart, variant.getId()).orElse(null);
        int currentQuantity = existingItem != null ? existingItem.getQuantity() : 0;

        long newQuantity = (long) currentQuantity + request.getQuantity();

        // Kiểm tra trạng thái và tồn kho
        validatePurchasable(variant, newQuantity);

        if (existingItem != null) {

            // Variant đã tồn tại: cộng thêm số lượng
            existingItem.setQuantity((int) newQuantity);

        } else {

            // Variant chưa tồn tại: tạo CartItem mới
            CartItem item = CartItem.builder()
                    .variant(variant)
                    .quantity((int) newQuantity)
                    .build();

            cart.addItem(item);
        }

        cart.setUpdatedAt(LocalDateTime.now());

        // Flush để đảm bảo CartItem mới đã được sinh ID
        cartRepository.saveAndFlush(cart);
        return cartMapper.toResponse(cart);
    }

    // CẬP NHẬT SỐ LƯỢNG
    @Transactional
    public CartResponse updateItem(UUID userId, Long itemId, UpdateCartItemRequest request) {
        validateQuantity(request.getQuantity());
        Cart cart = getExistingCartForUpdate(userId);
        CartItem item = findCartItem(cart, itemId);
        int currentQuantity = item.getQuantity();
        int newQuantity = request.getQuantity();

        // Không có thay đổi
        if (newQuantity == currentQuantity) {
            return cartMapper.toResponse(cart);
        }

        // Chỉ kiểm tra trạng thái và tồn kho khi tăng số lượng
        if (newQuantity > currentQuantity) {
            validatePurchasable(item.getVariant(), newQuantity);
        }

        // Cho phép giảm số lượng ngay cả khi sản phẩm
        // đã hết hàng hoặc không còn đủ tồn kho
        item.setQuantity(newQuantity);
        cart.setUpdatedAt(LocalDateTime.now());
        return cartMapper.toResponse(cart);
    }

    // XÓA MỘT SẢN PHẨM
    @Transactional
    public CartResponse removeItem(UUID userId, Long itemId) {
        Cart cart = getExistingCartForUpdate(userId);
        CartItem item = findCartItem(cart, itemId);
        cart.removeItem(item);
        cart.setUpdatedAt(LocalDateTime.now());
        return cartMapper.toResponse(cart);
    }

    // XÓA TOÀN BỘ GIỎ HÀNG
    @Transactional
    public CartResponse clearCart(UUID userId) {
        lockUser(userId);
        return cartRepository.findByUserIdForUpdate(userId)
                .map(cart -> {
                    if (!cart.getItems().isEmpty()) {
                        // Tạo bản sao để tránh
                        // ConcurrentModificationException
                        new ArrayList<>(cart.getItems()).forEach(cart::removeItem);
                        cart.setUpdatedAt(LocalDateTime.now());
                    }
                    return cartMapper.toResponse(cart);
                })
                .orElseGet(this::emptyCart);
    }

    // CART HELPERS

    //Nếu User chưa có Cart → tự động tạo Cart.
    //Nếu User đã có Cart → sử dụng Cart hiện tại.
    private Cart getOrCreateCartForUpdate(UUID userId) {
        User user = lockUser(userId);
        return cartRepository.findByUserIdForUpdate(userId)
                .orElseGet(() -> cartRepository.save(
                                Cart.builder()
                                        .user(user)
                                        .build()
                        )
                );
    }

    private Cart getExistingCartForUpdate(UUID userId) {
        lockUser(userId);
        return cartRepository.findByUserIdForUpdate(userId)
                .orElseThrow(() -> notFound("Cart not found"));
    }

    private User lockUser(UUID userId) {

        return userRepository.findByIdForUpdate(userId)
                .orElseThrow(() -> notFound("User not found"));
    }

    private CartResponse emptyCart() {

        return CartResponse.builder()
                .id(null)
                .items(List.of())
                .totalItems(0)
                .totalQuantity(0)
                .subtotal(BigDecimal.ZERO)
                .build();
    }

    // ==================================================
    // CART ITEM HELPERS
    // ==================================================
    private CartItem findCartItem(Cart cart, Long itemId) {

        return cart.getItems()
                .stream()
                .filter(item -> item.getId().equals(itemId))
                .findFirst()
                .orElseThrow(() -> notFound("Cart item not found"));
    }

    private Optional<CartItem> findItemByVariantId(Cart cart, Long variantId) {
        return cart.getItems()
                .stream()
                .filter(item ->
                        item.getVariant()
                                .getId()
                                .equals(variantId)
                )
                .findFirst();
    }

    private ProductVariant findVariant(Long variantId) {

        return productVariantRepository.findById(variantId)
                .orElseThrow(() -> notFound("Product variant not found"));
    }

    // ==================================================
    // VALIDATION
    // ==================================================

    private void validateQuantity(Integer quantity) {
        if (quantity == null || quantity <= 0) {
            throw badRequest("Quantity must be greater than zero");
        }
    }

    private void validateVariantId(Long variantId) {

        if (variantId == null || variantId <= 0) {
            throw badRequest("Invalid product variant ID");
        }
    }

    private void validatePurchasable(ProductVariant variant, long quantity) {
        if (quantity <= 0) {
            throw badRequest("Quantity must be greater than zero");
        }
        ProductStatus productStatus = variant.getProduct().getStatus();
        ProductStatus variantStatus = variant.getStatus();
        // Kiểm tra trạng thái Product
        if (productStatus == ProductStatus.OUT_OF_STOCK) {
            throw conflict("Product is out of stock");
        }

        if (productStatus != ProductStatus.ACTIVE) {
            throw conflict("Product is unavailable");
        }

        // Kiểm tra trạng thái Variant
        if (variantStatus == ProductStatus.OUT_OF_STOCK) {
            throw conflict("Product variant is out of stock");
        }

        if (variantStatus != ProductStatus.ACTIVE) {
            throw conflict("Product variant is unavailable");
        }

        // Kiểm tra tồn kho thực tế có thể bán
        int availableQuantity = variant.getAvailableQuantity();
        if (availableQuantity <= 0) {
            throw conflict("Product variant is out of stock");
        }
        if (quantity > availableQuantity) {
            throw conflict("Insufficient stock");
        }
    }

    // ==================================================
    // EXCEPTION HELPERS
    // ==================================================

    private ResponseStatusException badRequest(String message) {
        return new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                message
        );
    }

    private ResponseStatusException notFound(String message) {

        return new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                message
        );
    }

    private ResponseStatusException conflict(String message) {

        return new ResponseStatusException(
                HttpStatus.CONFLICT,
                message
        );
    }
}
