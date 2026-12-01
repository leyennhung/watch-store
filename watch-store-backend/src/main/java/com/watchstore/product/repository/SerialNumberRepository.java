package com.watchstore.product.repository;

import com.watchstore.product.entity.SerialNumber;
import com.watchstore.product.enums.SerialNumberStatus;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface SerialNumberRepository extends JpaRepository<SerialNumber, Long> {
    boolean existsBySerialNumberIn(Collection<String> serialNumbers);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT s FROM SerialNumber s WHERE s.id = :id")
    Optional<SerialNumber> findByIdForUpdate(@Param("id") Long id);

    List<SerialNumber> findByVariant_IdAndStatusOrderByIdAsc(Long variantId, SerialNumberStatus status);

    long countByVariant_IdAndStatus(Long variantId, SerialNumberStatus status);

    Optional<SerialNumber> findBySerialNumber(String serialNumber);

    boolean existsBySerialNumber(String serialNumber);
}