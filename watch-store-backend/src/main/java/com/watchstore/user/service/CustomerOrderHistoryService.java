package com.watchstore.user.service;

import com.watchstore.order.dto.request.OrderFilterRequest;
import com.watchstore.order.repository.OrderRepository;
import com.watchstore.order.service.OrderQueryService;
import com.watchstore.user.dto.response.CustomerOrderHistoryResponse;
import com.watchstore.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CustomerOrderHistoryService {
    private final UserRepository userRepository;
    private final OrderRepository orderRepository;
    private final OrderQueryService orderQueryService;

    // Lấy lịch sử phân trang và thống kê trên toàn bộ đơn của khách.
    @Transactional(readOnly = true, isolation = Isolation.REPEATABLE_READ)
    public CustomerOrderHistoryResponse getHistory(UUID customerId, OrderFilterRequest filter) {
        if (!userRepository.existsByIdAndRoles_Name(customerId, "CUSTOMER")) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy khách hàng");
        }

        var totals = orderRepository.summarizeCustomerOrders(customerId.toString());
        BigDecimal average = totals.getCompletedOrders() == 0 ? BigDecimal.ZERO
                : totals.getNetSpent().divide(BigDecimal.valueOf(totals.getCompletedOrders()), 2, RoundingMode.HALF_UP);
        var summary = new CustomerOrderHistoryResponse.Summary(totals.getTotalOrders(), totals.getCompletedOrders(),
                totals.getNetSpent(), average, totals.getLatestOrderAt());

        return new CustomerOrderHistoryResponse(orderQueryService.getOrders(customerId, filter), summary);
    }
}
