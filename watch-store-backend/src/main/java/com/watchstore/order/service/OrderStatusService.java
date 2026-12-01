package com.watchstore.order.service;

import com.watchstore.order.entity.Order;
import com.watchstore.order.entity.OrderStatusHistory;
import com.watchstore.order.enums.OrderStatus;
import com.watchstore.order.enums.OrderStatusSource;
import com.watchstore.order.repository.OrderStatusHistoryRepository;
import com.watchstore.user.entity.User;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class OrderStatusService {

    private final OrderStatusHistoryRepository historyRepository;

    // Ghi nhận trạng thái đầu tiên khi tạo đơn hàng.
    @Transactional(propagation = Propagation.MANDATORY)
    public void recordCreated(Order order, User actor) {

        OrderStatusHistory history = OrderStatusHistory.builder()
                .order(order)
                .oldStatus(null)
                .newStatus(order.getStatus())
                .changedBy(actor)
                .source(OrderStatusSource.CUSTOMER)
                .reason("Order created")
                .build();

        historyRepository.save(history);
    }

    //chuyển trạng thái có kiểm tra trạng thái nguồn
    @Transactional(propagation = Propagation.MANDATORY)
    public void transition(
            Order order,
            OrderStatus expectedStatus,
            OrderStatus newStatus,
            OrderStatusSource source,
            User actor,
            String reason) {

        if (order.getStatus() != expectedStatus) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Invalid order status transition");
        }

        OrderStatus oldStatus = order.getStatus();

        order.setStatus(newStatus);

        historyRepository.save(
                OrderStatusHistory.builder()
                        .order(order)
                        .oldStatus(oldStatus)
                        .newStatus(newStatus)
                        .changedBy(actor)
                        .source(source)
                        .reason(reason)
                        .build()
        );
    }
}