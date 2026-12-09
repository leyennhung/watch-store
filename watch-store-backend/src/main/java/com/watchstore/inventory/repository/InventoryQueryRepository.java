package com.watchstore.inventory.repository;

import com.watchstore.product.entity.Product;
import com.watchstore.product.entity.ProductVariant;
import com.watchstore.product.entity.VariantAttributeValue;
import com.watchstore.product.entity.ProductImage;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;

public interface InventoryQueryRepository extends JpaRepository<Product, Long> {

    @EntityGraph(attributePaths = {
            "brand",
            "collection",
            "movement"
    })
    @Query(
            value = """
        SELECT p
        FROM Product p
        WHERE (
            :keyword IS NULL
            OR LOWER(p.name) LIKE LOWER(
                CONCAT('%', :keyword, '%')
            )
            OR LOWER(p.slug) LIKE LOWER(
                CONCAT('%', :keyword, '%')
            )
        )
        """,
            countQuery = """
        SELECT COUNT(p)
        FROM Product p
        WHERE (
            :keyword IS NULL
            OR LOWER(p.name) LIKE LOWER(
                CONCAT('%', :keyword, '%')
            )
            OR LOWER(p.slug) LIKE LOWER(
                CONCAT('%', :keyword, '%')
            )
        )
        """
    )
    Page<Product> findInventoryProducts(
            @Param("keyword") String keyword,
            Pageable pageable
    );

    @Query("""
    SELECT
        v.product.id AS productId,
        COUNT(v.id) AS variantCount,

        MIN(v.originalPrice) AS minOriginalPrice,
        MIN(v.salePrice) AS minSalePrice,

        COALESCE(SUM(v.stockQuantity), 0) AS totalStock,
        COALESCE(SUM(v.reservedQuantity), 0) AS totalReserved,

        COALESCE(
            SUM(v.stockQuantity - v.reservedQuantity),
            0
        ) AS totalAvailable,

        COALESCE(
            SUM(
                CASE
                    WHEN v.stockQuantity - v.reservedQuantity = 0
                    THEN 1
                    ELSE 0
                END
            ),
            0
        ) AS outOfStockVariants,

        COALESCE(
            SUM(
                CASE
                    WHEN v.stockQuantity - v.reservedQuantity > 0
                     AND v.stockQuantity - v.reservedQuantity <= v.minStock
                    THEN 1
                    ELSE 0
                END
            ),
            0
        ) AS lowStockVariants

    FROM ProductVariant v
    WHERE v.product.id IN :productIds
    GROUP BY v.product.id
    """)
    List<ProductInventorySummary> summarizeProducts(
            @Param("productIds") List<Long> productIds
    );

    @Query(
            value = """
            SELECT v
            FROM ProductVariant v
            WHERE v.product.id = :productId
              AND (
                  :keyword IS NULL
                  OR LOWER(v.sku) LIKE LOWER(
                      CONCAT('%', :keyword, '%')
                  )
                  OR LOWER(v.combinationKey) LIKE LOWER(
                      CONCAT('%', :keyword, '%')
                  )
              )
            """,
            countQuery = """
            SELECT COUNT(v)
            FROM ProductVariant v
            WHERE v.product.id = :productId
              AND (
                  :keyword IS NULL
                  OR LOWER(v.sku) LIKE LOWER(
                      CONCAT('%', :keyword, '%')
                  )
                  OR LOWER(v.combinationKey) LIKE LOWER(
                      CONCAT('%', :keyword, '%')
                  )
              )
            """
    )
    Page<ProductVariant> findInventoryVariants(
            @Param("productId") Long productId,
            @Param("keyword") String keyword,
            Pageable pageable
    );

    @Query("""
        SELECT va
        FROM VariantAttributeValue va
        JOIN FETCH va.attribute
        JOIN FETCH va.attributeValue
        WHERE va.variant.id IN :variantIds
        ORDER BY va.attribute.name ASC
        """)
    List<VariantAttributeValue> findVariantAttributes(
            @Param("variantIds") List<Long> variantIds
    );

    @Query("""
        SELECT img
        FROM ProductImage img
        WHERE img.product.id IN :productIds
        ORDER BY img.sortOrder ASC, img.id ASC
        """)
    List<ProductImage> findProductImages(
            @Param("productIds") List<Long> productIds
    );

    interface ProductInventorySummary {

        Long getProductId();
        Long getVariantCount();

        BigDecimal getMinOriginalPrice();
        BigDecimal getMinSalePrice();

        Long getTotalStock();
        Long getTotalReserved();
        Long getTotalAvailable();

        Long getLowStockVariants();
        Long getOutOfStockVariants();
    }

    @Query("""
    SELECT DISTINCT p
    FROM Product p
    LEFT JOIN FETCH p.categories
    WHERE p.id IN :productIds
    """)
    List<Product> findProductsWithCategories(
            @Param("productIds") List<Long> productIds
    );
}