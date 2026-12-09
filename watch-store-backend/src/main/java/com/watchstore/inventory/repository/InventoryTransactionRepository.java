package com.watchstore.inventory.repository;

import com.watchstore.inventory.entity.InventoryTransaction;
import com.watchstore.inventory.entity.InventoryTransactionType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import java.util.List;
import java.util.UUID;

public interface InventoryTransactionRepository extends
        JpaRepository<InventoryTransaction, Long>,
        JpaSpecificationExecutor<InventoryTransaction> {

    Page<InventoryTransaction> findByVariant_Id(
            Long variantId, Pageable pageable
    );

    Page<InventoryTransaction> findByType(
            InventoryTransactionType type, Pageable pageable
    );

    List<InventoryTransaction> findByReceipt_IdOrderByCreatedAtAsc(
            Long receiptId
    );
    // admin xem lịch sử tồn kho của 1 đơn hàng
    List<InventoryTransaction> findByOrder_IdOrderByCreatedAtAscIdAsc(
            UUID orderId
    );

    List<InventoryTransaction> findByOrder_IdAndType(
            UUID orderId, InventoryTransactionType type
    );

    List<InventoryTransaction> findByOrder_IdAndVariant_Id(UUID orderId, Long variantId);
}