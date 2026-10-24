package com.watchstore.product.repository;

import com.watchstore.product.entity.Product;
import com.watchstore.product.enums.Gender;
import com.watchstore.product.enums.ProductStatus;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {

    // 1. Sản phẩm mới nhất (New Arrivals)
    List<Product> findByStatusOrderByCreatedAtDesc(ProductStatus status, Pageable pageable);

    // 2. Sản phẩm giảm giá (Hot Deals)
    @Query("SELECT DISTINCT p FROM Product p JOIN FETCH p.brand JOIN p.variants v WHERE p.status = :status AND v.salePrice IS NOT NULL AND v.salePrice < v.originalPrice ORDER BY (v.originalPrice - v.salePrice) DESC")
    List<Product> findTopDiscountedProducts(ProductStatus status, Pageable pageable);

    // 3. Sản phẩm phổ biến nhất (Popular) - Tạm thời sắp xếp theo số lượng Variant bán ra / ID hoặc lượt xem
    @Query("SELECT p FROM Product p JOIN FETCH p.brand WHERE p.status = :status ORDER BY p.id DESC")
    List<Product> findPopularProducts(ProductStatus status, Pageable pageable);

    // 4. Sản phẩm theo Giới tính (Men / Women / Unisex)
    List<Product> findByGenderAndStatusOrderByCreatedAtDesc(Gender gender, ProductStatus status, Pageable pageable);

    // 5. Sản phẩm dành cho Configurator (Lấy sản phẩm mới nhất hỗ trợ tùy chỉnh)
    Optional<Product> findFirstByStatusOrderByCreatedAtDesc(ProductStatus status);
}