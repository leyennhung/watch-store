package com.watchstore.brand.repository;

import com.watchstore.brand.entity.Brand;
import com.watchstore.brand.entity.BrandStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface BrandRepository extends JpaRepository<Brand, Long> {
    List<Brand> findByStatus(BrandStatus status);
    Optional<Brand> findBySlug(String slug);
}