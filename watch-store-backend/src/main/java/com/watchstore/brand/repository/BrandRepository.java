package com.watchstore.brand.repository;

import com.watchstore.brand.entity.Brand;
import com.watchstore.brand.entity.BrandStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface BrandRepository extends JpaRepository<Brand, Long> {
    // Danh sách brand ACTIVE
    List<Brand> findByStatus(BrandStatus status);

    // Tìm brand theo slug
    Optional<Brand> findBySlug(String slug);

    // Kiểm tra slug khi thêm
    boolean existsBySlug(String slug);

    // Kiểm tra slug khi sửa (loại trừ chính brand đang sửa)
    boolean existsBySlugAndIdNot(String slug, Long id);
}