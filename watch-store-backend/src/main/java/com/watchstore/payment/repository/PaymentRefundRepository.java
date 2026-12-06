package com.watchstore.payment.repository;

import com.watchstore.payment.entity.PaymentRefund;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface PaymentRefundRepository extends JpaRepository<PaymentRefund, String> {

    Optional<PaymentRefund> findByPaymentId(UUID paymentId);
}