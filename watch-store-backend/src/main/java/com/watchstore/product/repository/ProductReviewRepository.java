package com.watchstore.product.repository;

import com.watchstore.product.entity.ProductReview;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;

public interface ProductReviewRepository extends JpaRepository<ProductReview, Long> {

    boolean existsByOrderItemId(Long orderItemId);

    List<ReviewItem> findByOrderItemIdIn(Collection<Long> orderItemIds);

    Page<ProductReview> findByProductId(Long productId, Pageable pageable);

    Page<ProductReview> findByProductIdAndRating(Long productId, Integer rating, Pageable pageable);

    long countByProductId(Long productId);

    @Query("select avg(r.rating) from ProductReview r where r.productId = :productId")
    Double averageRatingByProductId(@Param("productId") Long productId);

    interface ReviewItem {
        Long getId();
        Long getOrderItemId();
    }
}
