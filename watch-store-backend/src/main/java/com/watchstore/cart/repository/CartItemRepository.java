package com.watchstore.cart.repository;

import com.watchstore.cart.entity.CartItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface CartItemRepository extends JpaRepository<CartItem, Long> {
    Optional<CartItem> findByCart_IdAndVariant_Id(Long cartId, Long variantId);
    Optional<CartItem> findByIdAndCart_User_Id(Long id, UUID userId);
}