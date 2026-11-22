package com.watchstore.category.repository;

import com.watchstore.category.entity.Category;
import com.watchstore.category.entity.CategoryStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface CategoryRepository extends JpaRepository<Category, Long> {
    List<Category> findByStatus(String status);
    List<Category> findByParentIsNullAndStatus(CategoryStatus status);
    Optional<Category> findBySlug(String slug);
    List<Category> findByStatus(CategoryStatus status);
    boolean existsBySlug(String slug);
    boolean existsBySlugAndIdNot(String slug, Long id);
}