package com.watchstore.order.mapper;

import com.watchstore.order.dto.response.OrderItemResponse;
import com.watchstore.order.dto.response.OrderSerialResponse;
import com.watchstore.order.entity.Order;
import com.watchstore.order.enums.OrderStatus;
import com.watchstore.order.repository.OrderItemSerialRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.*;
import java.util.stream.Collectors;

@Component
@RequiredArgsConstructor
public class OrderSerialDetailMapper {

    private final OrderItemSerialRepository orderItemSerialRepository;

    // Bổ sung serial cho Admin hoặc Customer đủ điều kiện xem.
    public void enrichSerials(Order order, List<OrderItemResponse> items, boolean management) {

        boolean customerVisible = order.getStatus() == OrderStatus.DELIVERED ||
                order.getStatus() == OrderStatus.COMPLETED;

        if (!management && !customerVisible) {
            items.forEach(item -> item.setSerials(List.of()));
            return;
        }

        // Truy vấn toàn bộ serial của đơn trong một lần.
        Map<Long, List<OrderSerialResponse>> grouped =
                orderItemSerialRepository.findActiveAssignmentsByOrderId(order.getId())
                        .stream()
                        .collect(Collectors.groupingBy(
                                a -> a.getOrderItem().getId(),
                                Collectors.mapping(a -> OrderSerialResponse.builder()
                                        .serialId(a.getSerialNumber().getId())
                                        .serialNumber(a.getSerialNumber().getSerialNumber())
                                        .status(a.getSerialNumber().getStatus())
                                        .warrantyStartDate(a.getWarrantyStartDate())
                                        .warrantyEndDate(a.getWarrantyEndDate())
                                        .build(), Collectors.toList())
                        ));

        items.forEach(item -> item.setSerials(
                grouped.getOrDefault(item.getOrderItemId(), List.of())));
    }
}