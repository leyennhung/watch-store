package com.watchstore.wishlist.repository;

import com.watchstore.wishlist.entity.WishlistItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

public interface WishlistItemRepository extends JpaRepository<WishlistItem, Long> {
    boolean existsByUser_IdAndProduct_Id(UUID userId, Long productId);

    void deleteByUser_IdAndProduct_Id(UUID userId, Long productId);

    // Lấy giá thấp nhất đang hiển thị và tình trạng tồn của sản phẩm đã lưu.
    @Query(value = """
        SELECT product.id AS productId, product.name AS name, product.slug AS slug,
               brand.name AS brandName, product.status AS status,
               (SELECT image.url FROM product_images image
                WHERE image.product_id = product.id AND image.type = 'MAIN'
                ORDER BY image.sort_order, image.id LIMIT 1) AS imageUrl,
               (SELECT MIN(COALESCE(variant.sale_price, variant.original_price))
                FROM product_variants variant
                WHERE variant.product_id = product.id
                  AND variant.status IN ('ACTIVE', 'OUT_OF_STOCK')) AS price,
               CASE WHEN product.status = 'ACTIVE' AND EXISTS (
                   SELECT 1 FROM product_variants variant
                   WHERE variant.product_id = product.id AND variant.status = 'ACTIVE'
                     AND variant.stock_quantity > variant.reserved_quantity
               ) THEN 1 ELSE 0 END AS inStock
        FROM wishlist_items item
        JOIN products product ON product.id = item.product_id
        JOIN brands brand ON brand.id = product.brand_id
        WHERE item.user_id = :userId AND (:productId IS NULL OR item.product_id = :productId)
        ORDER BY item.created_at DESC, item.id DESC
        """, nativeQuery = true)
    List<ItemRow> findItems(@Param("userId") String userId, @Param("productId") Long productId);

    interface ItemRow {
        long getProductId();
        String getName();
        String getSlug();
        String getBrandName();
        String getStatus();
        String getImageUrl();
        BigDecimal getPrice();
        int getInStock();
    }
}
