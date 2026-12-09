package com.watchstore.movement.repository;

import com.watchstore.movement.entity.Movement;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface MovementRepository extends JpaRepository<Movement, Long> {
    boolean existsByIdAndProductsIsNotEmpty(Long id);
}