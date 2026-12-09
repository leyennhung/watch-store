package com.watchstore.payment.repository;

import com.watchstore.payment.entity.Payment;
import com.watchstore.payment.enums.PaymentMethod;
import com.watchstore.payment.enums.PaymentStatus;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface PaymentRepository extends JpaRepository<Payment, UUID> {

    Optional<Payment> findByTransactionRef(String transactionRef);

    Optional<Payment> findByPaymentMethodAndProviderTransactionNo(PaymentMethod paymentMethod, String providerTransactionNo);

    List<Payment> findByOrder_IdOrderByCreatedAtDesc(UUID orderId);

    List<Payment> findByOrder_IdAndStatus(UUID orderId, PaymentStatus status);

    Optional<Payment> findFirstByOrder_IdAndStatusOrderByCreatedAtDesc(UUID orderId, PaymentStatus status);

    boolean existsByOrder_IdAndStatus(UUID orderId, PaymentStatus status);

    @Query("""
        SELECT p.order.id FROM Payment p
        WHERE p.transactionRef = :transactionRef
    """)
    Optional<UUID> findOrderIdByTransactionRef(@Param("transactionRef") String transactionRef);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
        SELECT p FROM Payment p
        WHERE p.transactionRef = :transactionRef
    """)
    Optional<Payment> findByTransactionRefForUpdate(@Param("transactionRef") String transactionRef);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
        SELECT p FROM Payment p
        WHERE p.id = :id
    """)
    Optional<Payment> findByIdForUpdate(@Param("id") UUID id);

    // lấy tất cả giao dịch thanh toán của đơn hàng - để kiểm tra huỷ đơn
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
    SELECT p FROM Payment p
    WHERE p.order.id = :orderId
    ORDER BY p.id ASC
    """)
    List<Payment> findAllByOrderIdForUpdate(@Param("orderId") UUID orderId);
}