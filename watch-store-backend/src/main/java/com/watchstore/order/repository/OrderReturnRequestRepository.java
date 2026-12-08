package com.watchstore.order.repository;

import com.watchstore.order.entity.OrderReturnRequest;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface OrderReturnRequestRepository
        extends JpaRepository<OrderReturnRequest, UUID> {
}