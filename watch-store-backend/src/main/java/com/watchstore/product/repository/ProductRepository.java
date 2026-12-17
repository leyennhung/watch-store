package com.watchstore.product.repository;

import com.watchstore.product.entity.Product;
import com.watchstore.product.enums.Gender;
import com.watchstore.product.enums.ProductStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long>, JpaSpecificationExecutor<Product> {

    // 1. Sản phẩm mới nhất (New Arrivals)
    List<Product> findByStatusOrderByCreatedAtDesc(ProductStatus status, Pageable pageable);

    // 2. Sản phẩm giảm giá (Hot Deals)
    @Query("""
    SELECT p
    FROM Product p
    JOIN FETCH p.brand
    WHERE p.status = :status
      AND EXISTS (
          SELECT v.id
          FROM ProductVariant v
          WHERE v.product = p
            AND v.salePrice IS NOT NULL
            AND v.salePrice < v.originalPrice
      )
    ORDER BY (
        SELECT MAX(v.originalPrice - v.salePrice)
        FROM ProductVariant v
        WHERE v.product = p
          AND v.salePrice IS NOT NULL
          AND v.salePrice < v.originalPrice
    ) DESC
    """)
    List<Product> findTopDiscountedProducts(ProductStatus status, Pageable pageable);

    // 3. Sản phẩm phổ biến nhất (Popular) - Tạm thời sắp xếp theo số lượng Variant bán ra / ID hoặc lượt xem
    @Query("SELECT p FROM Product p JOIN FETCH p.brand WHERE p.status = :status ORDER BY p.id DESC")
    List<Product> findPopularProducts(ProductStatus status, Pageable pageable);

    // Sản phẩm dành cho Configurator (Lấy sản phẩm mới nhất hỗ trợ tùy chỉnh)
    Optional<Product> findFirstByStatusOrderByCreatedAtDesc(ProductStatus status);

    // Detail cho cus
    Optional<Product> findBySlugAndStatus(String slug, ProductStatus status);

    //Detail by slug
    Optional<Product> findBySlug(String slug);

    //Dánh sách sản phẩm
    Page<Product> findAllByStatusIn(List<ProductStatus> statuses, Pageable pageable);

    // Kiểm tra slug
    boolean existsBySlug(String slug);
    boolean existsBySlugAndIdNot(String slug, Long id);

    // Tính tổng sản phẩm và theo status
    @Query("""
    SELECT p.status, COUNT(p)
    FROM Product p
    GROUP BY p.status
    """)
    List<Object[]> countProductsByStatus();

    // Product vpwos category
    @Query("""
    SELECT CASE WHEN COUNT(p) > 0 THEN true ELSE false END
    FROM Product p
    JOIN p.categories c
    WHERE c.id = :categoryId
    """)
    boolean existsByCategoryId(@Param("categoryId") Long categoryId);

    // Kiểm tra có sản phẩm nào liên quan đến collection
    boolean existsByCollection_Id(Long collectionId);

    // Kiểm tra có sản phẩm liên quan đến brand
    boolean existsByBrandId(Long brandId);
}
