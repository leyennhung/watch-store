package com.watchstore.order.service;

import com.watchstore.order.enums.OrderStatus;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;
import java.util.Set;
// các quy tắc chuyển đổi trạng thái đơn hàng
@Component
public class OrderTransitionPolicy {

    private static final Map<OrderStatus, Set<OrderStatus>> TRANSITIONS = Map.of(
            OrderStatus.PENDING_PAYMENT, Set.of(OrderStatus.PENDING_CONFIRMATION, OrderStatus.CANCELLED, OrderStatus.EXPIRED),
            OrderStatus.PENDING_CONFIRMATION, Set.of(OrderStatus.CONFIRMED, OrderStatus.CANCELLED),
            OrderStatus.CONFIRMED, Set.of(OrderStatus.SHIPPING, OrderStatus.CANCELLED,  OrderStatus.RETURNING),
            OrderStatus.SHIPPING, Set.of(OrderStatus.DELIVERED, OrderStatus.RETURNING),
            OrderStatus.DELIVERED, Set.of(OrderStatus.COMPLETED, OrderStatus.RETURNING),
            OrderStatus.COMPLETED, Set.of(OrderStatus.RETURNING),
            OrderStatus.RETURNING, Set.of(OrderStatus.RETURNED)
    );

    // Kiểm tra trạng thái có được phép chuyển đổi hay không.
    public boolean canTransition(OrderStatus current, OrderStatus target) {
        return current != null && target != null &&
                TRANSITIONS.getOrDefault(current, Set.of()).contains(target);
    }

    // Từ chối chuyển đổi trạng thái không hợp lệ.
    public void validate(OrderStatus current, OrderStatus target) {
        if (!canTransition(current, target)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Cannot change order status from " + current + " to " + target);
        }
    }
}
