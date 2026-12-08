package com.watchstore.order.repository;

import com.watchstore.order.entity.OrderReturnRequest;
import com.watchstore.order.enums.OrderReturnRequestStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;
import java.util.UUID;

public interface OrderReturnRequestRepository
        extends JpaRepository<OrderReturnRequest, UUID> {

    List<OrderReturnRequest> findByOrderIdInAndStatusNot(
            Collection<UUID> orderIds, OrderReturnRequestStatus status);
}
