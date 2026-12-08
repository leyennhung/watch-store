package com.watchstore.payment.repository;

import com.watchstore.payment.entity.PaymentRefund;
import com.watchstore.payment.enums.PaymentRefundStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface PaymentRefundRepository extends JpaRepository<PaymentRefund, String> {

    Optional<PaymentRefund> findByPaymentId(UUID paymentId);

    Page<PaymentRefund> findAllByStatus(
            PaymentRefundStatus status, Pageable pageable);

    List<PaymentRefund> findAllByPaymentIdIn(Collection<UUID> paymentIds);

    List<PaymentRefund> findTop100ByStatusInAndUpdatedAtBefore(
            Collection<PaymentRefundStatus> statuses,
            LocalDateTime before);
}