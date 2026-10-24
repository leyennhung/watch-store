package com.watchstore.category.repository;

import com.watchstore.category.entity.Category;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface CategoryRepository extends JpaRepository<Category, Long> {
    List<Category> findByStatus(String status);
    List<Category> findByParentIsNullAndStatus(String status);
    Optional<Category> findBySlug(String slug);
}