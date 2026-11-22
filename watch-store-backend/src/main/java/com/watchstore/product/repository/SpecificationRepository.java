package com.watchstore.product.repository;

import com.watchstore.product.entity.Specification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface SpecificationRepository extends JpaRepository<Specification, Long> {
    Optional<Specification> findByNameIgnoreCase(String name);
}