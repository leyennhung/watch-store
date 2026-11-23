package com.watchstore.collection.repository;

import com.watchstore.collection.entity.Collection;
import com.watchstore.collection.entity.CollectionStatus;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CollectionRepository extends JpaRepository<Collection, Long> {
    // Danh sách bộ sưu tập ACTIVE
    @EntityGraph(attributePaths = "brand")
    List<Collection> findByStatus(CollectionStatus status);

    // Tất cả bộ sưu tập
    @Override
    @EntityGraph(attributePaths = "brand")
    List<Collection> findAll();

    // Chi tiết theo ID
    @Override
    @EntityGraph(attributePaths = "brand")
    Optional<Collection> findById(Long id);

    // Tìm theo slug
    Optional<Collection> findBySlug(String slug);

    // Kiểm tra slug khi thêm
    boolean existsBySlug(String slug);

    // Kiểm tra slug khi sửa
    boolean existsBySlugAndIdNot(String slug, Long id);

    // Kiêm tra có brand nào liên quan đến collection
    boolean existsByBrandId(Long brandId);
}
