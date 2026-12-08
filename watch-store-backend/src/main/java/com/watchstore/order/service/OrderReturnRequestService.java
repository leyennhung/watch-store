package com.watchstore.order.service;

import com.watchstore.order.dto.request.CreateOrderReturnRequest;
import com.watchstore.order.dto.request.ReviewOrderReturnRequest;
import com.watchstore.order.dto.response.OrderReturnRequestResponse;
import com.watchstore.order.entity.Order;
import com.watchstore.order.entity.OrderReturnRequest;
import com.watchstore.order.enums.OrderReturnRequestStatus;
import com.watchstore.order.enums.OrderStatus;
import com.watchstore.order.repository.OrderRepository;
import com.watchstore.order.repository.OrderReturnRequestRepository;
import com.watchstore.security.util.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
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
public class OrderReturnRequestService {

    private static final String MANAGE = "hasRole('ADMIN') or (hasRole('STAFF') and hasAuthority('ORDER_MANAGE'))";
    private static final ZoneId ZONE = ZoneId.of("Asia/Ho_Chi_Minh");

    private final OrderRepository orders;
    private final OrderReturnRequestRepository requests;

    @Value("${order.return-window-days:7}")
    private int returnWindowDays;

    @PreAuthorize("hasRole('CUSTOMER')")
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public OrderReturnRequestResponse create(UUID orderId, CreateOrderReturnRequest input) {
        Order order = orders.findByIdAndUserIdForUpdate(orderId, actorId())
                .orElseThrow(() -> notFound("Order not found"));

        var existing = requests.findById(orderId);
        if (existing.isPresent()) {
            return response(existing.get());
        }

        LocalDateTime now = LocalDateTime.now(ZONE);
        if (!isReceivedOrder(order)
                || order.getDeliveredAt() == null
                || now.isAfter(order.getDeliveredAt().plusDays(returnWindowDays))) {
            throw conflict("Order is outside the return policy");
        }

        return response(requests.save(OrderReturnRequest.builder()
                .orderId(orderId)
                .status(OrderReturnRequestStatus.REQUESTED)
                .reason(input.getReason().trim())
                .pickupAddress(order.getAddressDetail())
                .createdAt(now)
                .build()));
    }

    @PreAuthorize("hasRole('CUSTOMER')")
    @Transactional(readOnly = true)
    public OrderReturnRequestResponse getCustomer(UUID orderId) {
        orders.findByIdAndUser_Id(orderId, actorId())
                .orElseThrow(() -> notFound("Order not found"));
        return response(findRequest(orderId));
    }

    @PreAuthorize(MANAGE)
    @Transactional(readOnly = true)
    public OrderReturnRequestResponse getAdmin(UUID orderId) {
        return response(findRequest(orderId));
    }

    @PreAuthorize(MANAGE)
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public OrderReturnRequestResponse review(UUID orderId, ReviewOrderReturnRequest input) {
        Order order = orders.findByIdForUpdate(orderId)
                .orElseThrow(() -> notFound("Order not found"));
        OrderReturnRequest request = findRequest(orderId);

        OrderReturnRequestStatus target = input.getApproved()
                ? OrderReturnRequestStatus.APPROVED
                : OrderReturnRequestStatus.REJECTED;

        // Cùng một quyết định gửi lại sẽ trả hồ sơ đã lưu.
        if (request.getStatus() == target) {
            return response(request);
        }
        if (request.getStatus() != OrderReturnRequestStatus.REQUESTED) {
            throw conflict("Return request has already been reviewed");
        }
        if (target == OrderReturnRequestStatus.APPROVED && !isReceivedOrder(order)) {
            throw conflict("Order is no longer eligible for customer return");
        }

        request.setStatus(target);
        request.setReviewNote(input.getNote().trim());
        request.setReviewedBy(actorId());
        request.setReviewedAt(LocalDateTime.now(ZONE));
        return response(request);
    }

    private boolean isReceivedOrder(Order order) {
        return order.getStatus() == OrderStatus.DELIVERED
                || order.getStatus() == OrderStatus.COMPLETED;
    }

    private OrderReturnRequest findRequest(UUID orderId) {
        return requests.findById(orderId)
                .orElseThrow(() -> notFound("Return request not found"));
    }

    private OrderReturnRequestResponse response(OrderReturnRequest request) {
        return OrderReturnRequestResponse.builder()
                .orderId(request.getOrderId())
                .status(request.getStatus())
                .reason(request.getReason())
                .reviewNote(request.getReviewNote())
                .createdAt(request.getCreatedAt())
                .reviewedAt(request.getReviewedAt())
                .receivedAt(request.getReceivedAt())
                .pickupAddress(request.getPickupAddress())
                .returnTrackingCode(request.getReturnTrackingCode())
                .returnShippingStatus(request.getReturnShippingStatus())
                .build();
    }

    private UUID actorId() {
        return UUID.fromString(SecurityUtils.getCurrentUserId());
    }

    private ResponseStatusException notFound(String message) {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, message);
    }

    private ResponseStatusException conflict(String message) {
        return new ResponseStatusException(HttpStatus.CONFLICT, message);
    }
}
