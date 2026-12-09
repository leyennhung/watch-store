package com.watchstore.product.repository;

import com.watchstore.product.entity.Attribute;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AttributeRepository extends JpaRepository<Attribute, Long> {
    @Override
    @EntityGraph(attributePaths = "values")
    List<Attribute> findAll();

    boolean existsByNameIgnoreCase(String name);
}