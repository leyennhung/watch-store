package com.watchstore.order.service;
// xử lý cho các status đơn kèm quy tắc OrderTransitionPolicy
import com.watchstore.inventory.service.InventoryService;
import com.watchstore.order.dto.response.OrderActionResponse;
import com.watchstore.order.entity.Order;
import com.watchstore.order.enums.OrderStatus;
import com.watchstore.order.enums.OrderStatusSource;
import com.watchstore.order.repository.OrderRepository;
import com.watchstore.payment.enums.PaymentMethod;
import com.watchstore.payment.enums.PaymentStatus;
import com.watchstore.security.util.SecurityUtils;
import com.watchstore.user.entity.User;
import com.watchstore.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class OrderLifecycleService {

    private static final ZoneId ZONE_ID = ZoneId.of("Asia/Ho_Chi_Minh");

    private final OrderRepository orderRepository;
    private final UserRepository userRepository;
    private final OrderStatusService orderStatusService;
    private final InventoryService inventoryService;

    // Admin/Staff xác nhận đơn hàng.
    @PreAuthorize("hasRole('ADMIN') or (hasRole('STAFF') and hasAuthority('ORDER_MANAGE'))")
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public OrderActionResponse confirmOrder(UUID orderId) {

        // 1. Lấy người thực hiện từ phiên đăng nhập.
        User actor = getCurrentActor();
        OrderStatusSource source = SecurityUtils.isAdmin() ? OrderStatusSource.ADMIN : OrderStatusSource.STAFF;

        // 2. Khóa đơn hàng để tránh cập nhật đồng thời.
        Order order = orderRepository.findByIdForUpdate(orderId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found"));

        // 3. Xử lý trường hợp request xác nhận bị gửi lại.
        if (order.getStatus() == OrderStatus.CONFIRMED) {
            return toActionResponse(order);
        }

        // 4. Kiểm tra trạng thái hiện tại.
        if (order.getStatus() != OrderStatus.PENDING_CONFIRMATION) {
            throw conflict("Only pending confirmation orders can be confirmed");
        }

        // 5. Kiểm tra điều kiện thanh toán và tồn kho đã giữ.
        validateConfirmationPayment(order);
        inventoryService.validateReservedStock(orderId);

        // 6. Cập nhật thời gian xác nhận và ghi lịch sử trạng thái.
        order.setConfirmedAt(LocalDateTime.now(ZONE_ID));

        orderStatusService.transition(order, OrderStatus.PENDING_CONFIRMATION,
                OrderStatus.CONFIRMED, source, actor, "Order confirmed");

        // 7. Flush để cập nhật updatedAt trước khi tạo response.
        orderRepository.flush();

        return toActionResponse(order);
    }

    // Kiểm tra điều kiện thanh toán trước khi xác nhận.
    private void validateConfirmationPayment(Order order) {

        if (order.getPaymentMethod() == PaymentMethod.VNPAY) {
            if (order.getPaymentStatus() != PaymentStatus.PAID) {
                throw conflict("VNPay order has not been paid");
            }
            return;
        }

        if (order.getPaymentMethod() == PaymentMethod.COD) {
            if (order.getPaymentStatus() != PaymentStatus.UNPAID) {
                throw conflict("Invalid COD payment status");
            }
            return;
        }

        throw conflict("Unsupported payment method");
    }

    // Lấy người thực hiện từ SecurityContext, không nhận actorId từ Frontend.
    private User getCurrentActor() {
        String userId = SecurityUtils.getCurrentUserId();

        if (userId == null || userId.isBlank()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required");
        }

        return userRepository.findById(UUID.fromString(userId))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found"));
    }

    // Ánh xạ kết quả sau khi thực hiện nghiệp vụ.
    private OrderActionResponse toActionResponse(Order order) {
        return OrderActionResponse.builder()
                .orderId(order.getId())
                .orderCode(order.getOrderCode())
                .status(order.getStatus())
                .paymentStatus(order.getPaymentStatus())
                .confirmedAt(order.getConfirmedAt())
                .updatedAt(order.getUpdatedAt())
                .build();
    }

    private ResponseStatusException conflict(String message) {
        return new ResponseStatusException(HttpStatus.CONFLICT, message);
    }
}
