package com.watchstore.cart.repository;

import com.watchstore.cart.entity.Cart;
import jakarta.persistence.LockModeType;

import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;

import java.util.Optional;
import java.util.UUID;

public interface CartRepository extends JpaRepository<Cart, Long> {
    @EntityGraph(attributePaths = {
            "items",
            "items.variant",
            "items.variant.product"
    })
    Optional<Cart> findByUser_Id(UUID userId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
        SELECT c
        FROM Cart c
        WHERE c.user.id = :userId
    """)
    Optional<Cart> findByUserIdForUpdate(@Param("userId") UUID userId);
}