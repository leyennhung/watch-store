package com.watchstore.wishlist.controller;

import com.watchstore.security.util.SecurityUtils;
import com.watchstore.wishlist.dto.response.WishlistItemResponse;
import com.watchstore.wishlist.service.WishlistService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/wishlist")
@RequiredArgsConstructor
@PreAuthorize("hasRole('CUSTOMER')")
public class WishlistController {
    private final WishlistService wishlistService;

    // Lấy danh sách yêu thích của khách đang đăng nhập.
    @GetMapping
    public List<WishlistItemResponse> getItems() {
        return wishlistService.getItems(currentUserId());
    }

    // Đánh dấu sản phẩm yêu thích.
    @PutMapping("/items/{productId}")
    public WishlistItemResponse addItem(@PathVariable Long productId) {
        return wishlistService.addItem(currentUserId(), productId);
    }

    // Bỏ sản phẩm khỏi yêu thích.
    @DeleteMapping("/items/{productId}")
    public ResponseEntity<Void> removeItem(@PathVariable Long productId) {
        wishlistService.removeItem(currentUserId(), productId);
        return ResponseEntity.noContent().build();
    }

    private UUID currentUserId() {
        return UUID.fromString(SecurityUtils.getCurrentUserId());
    }
}
