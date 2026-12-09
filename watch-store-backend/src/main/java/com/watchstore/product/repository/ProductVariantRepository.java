package com.watchstore.product.repository;

import com.watchstore.inventory.repository.InventoryProductProjection;
import com.watchstore.product.entity.ProductVariant;
import com.watchstore.product.enums.ImageType;
import jakarta.persistence.LockModeType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ProductVariantRepository extends JpaRepository<ProductVariant, Long> {
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT v FROM ProductVariant v WHERE v.id = :id")
    Optional<ProductVariant> findByIdForUpdate(@Param("id") Long id);

    @Query(
            value = """
            SELECT
                p.id AS id,
                p.name AS name,
                p.slug AS slug,
                b.name AS brandName,
                b.slug AS brandSlug,
                (
                    SELECT c.name
                    FROM Category c
                    JOIN c.products cp
                    WHERE cp = p
                    ORDER BY c.id ASC
                    LIMIT 1
                ) AS categoryName,
                (
                    SELECT c.slug
                    FROM Category c
                    JOIN c.products cp
                    WHERE cp = p
                    ORDER BY c.id ASC
                    LIMIT 1
                ) AS categorySlug,
                COALESCE(
                    (
                        SELECT pi.url
                        FROM ProductImage pi
                        WHERE pi.product = p
                          AND pi.type = :mainType
                        ORDER BY pi.sortOrder ASC, pi.id ASC
                        LIMIT 1
                    ),
                    (
                        SELECT pi.url
                        FROM ProductImage pi
                        WHERE pi.product = p
                        ORDER BY pi.sortOrder ASC, pi.id ASC
                        LIMIT 1
                    )
                ) AS imageUrl,
                (
                    SELECT MIN(v2.originalPrice)
                    FROM ProductVariant v2
                    WHERE v2.product = p
                ) AS minOriginalPrice,
                (
                    SELECT MIN(v2.salePrice)
                    FROM ProductVariant v2
                    WHERE v2.product = p
                      AND v2.salePrice IS NOT NULL
                ) AS minSalePrice,
                p.status AS status,
                COUNT(v.id) AS totalVariants,
                COALESCE(SUM(v.stockQuantity), 0) AS totalStock,
                COALESCE(SUM(v.reservedQuantity), 0) AS totalReserved,
                COALESCE(SUM(v.stockQuantity - v.reservedQuantity), 0) AS totalAvailable

            FROM Product p
            JOIN p.brand b
            LEFT JOIN p.variants v

            GROUP BY
                p.id,
                p.name,
                p.slug,
                b.name,
                b.slug,
                p.status,
                p.createdAt

            ORDER BY p.createdAt DESC
            """,
            countQuery = """
            SELECT COUNT(p.id)
            FROM Product p
            """
    )
    Page<InventoryProductProjection> findInventoryProducts(@Param("mainType") com.watchstore.product.enums.ImageType mainType, Pageable pageable);

    List<ProductVariant> findAllByProduct_IdOrderByIdAsc(Long productId);

    boolean existsBySkuIgnoreCase(String sku);
    boolean existsBySkuIgnoreCaseAndIdNot(String sku, Long id);
}
