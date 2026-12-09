package com.watchstore.inventory.repository;

import com.watchstore.inventory.entity.StockReceipt;
import org.springframework.data.jpa.repository.JpaRepository;

public interface StockReceiptRepository extends JpaRepository<StockReceipt, Long> {
    boolean existsBySupplier_Id(Long supplierId);
}
