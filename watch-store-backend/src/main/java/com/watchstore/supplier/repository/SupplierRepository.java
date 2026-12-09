package com.watchstore.supplier.repository;

import com.watchstore.supplier.entity.Supplier;
import com.watchstore.supplier.entity.SupplierStatus;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SupplierRepository extends JpaRepository<Supplier, Long> {
    boolean existsByCode(String code);
    boolean existsByCodeAndIdNot(String code, Long id);

    List<Supplier> findByStatusOrderByNameAscIdAsc(SupplierStatus status);

    @Lock(LockModeType.PESSIMISTIC_READ)
    Optional<Supplier> findByIdAndStatus(Long id, SupplierStatus status);
}
