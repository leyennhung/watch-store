package com.watchstore.cart.controller;

import com.watchstore.cart.dto.request.AddCartItemRequest;
import com.watchstore.cart.dto.request.UpdateCartItemRequest;
import com.watchstore.cart.dto.response.CartResponse;
import com.watchstore.cart.service.CartService;
import com.watchstore.security.util.SecurityUtils;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/cart")
@RequiredArgsConstructor
@PreAuthorize("hasRole('CUSTOMER')")
public class CartController {

    private final CartService cartService;

    // Lấy giỏ hàng
    @GetMapping
    public CartResponse getCart() {
        return cartService.getCart(
                UUID.fromString(SecurityUtils.getCurrentUserId())
        );
    }

    // Thêm sản phẩm vào giỏ hàng
    @PostMapping("/items")
    public CartResponse addItem(
            @Valid @RequestBody AddCartItemRequest request
    ) {
        return cartService.addItem(
                UUID.fromString(SecurityUtils.getCurrentUserId()),
                request
        );
    }

    // Cập nhật số lượng
    @PatchMapping("/items/{itemId}")
    public CartResponse updateItem(
            @PathVariable Long itemId,
            @Valid @RequestBody UpdateCartItemRequest request
    ) {
        return cartService.updateItem(
                UUID.fromString(SecurityUtils.getCurrentUserId()),
                itemId,
                request
        );
    }

    // Xóa sản phẩm khỏi giỏ hàng
    @DeleteMapping("/items/{itemId}")
    public CartResponse removeItem(
            @PathVariable Long itemId
    ) {
        return cartService.removeItem(
                UUID.fromString(SecurityUtils.getCurrentUserId()),
                itemId
        );
    }

    // Xóa toàn bộ giỏ hàng
    @DeleteMapping("/items")
    public CartResponse clearCart() {
        return cartService.clearCart(
                UUID.fromString(SecurityUtils.getCurrentUserId())
        );
    }
}