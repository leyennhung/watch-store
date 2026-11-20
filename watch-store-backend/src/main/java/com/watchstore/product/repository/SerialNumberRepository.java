package com.watchstore.product.repository;

import com.watchstore.product.entity.SerialNumber;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;

public interface SerialNumberRepository extends JpaRepository<SerialNumber, Long> {
    boolean existsBySerialNumberIn(Collection<String> serialNumbers);
}