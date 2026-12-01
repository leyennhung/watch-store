package com.watchstore.order.service;

import com.watchstore.order.dto.request.AdminOrderFilterRequest;
import com.watchstore.order.dto.response.*;
import com.watchstore.order.entity.Order;
import com.watchstore.order.entity.OrderItem;
import com.watchstore.order.mapper.OrderMapper;
import com.watchstore.order.mapper.OrderSerialDetailMapper;
import com.watchstore.order.repository.OrderRepository;
import com.watchstore.order.repository.OrderItemRepository;
import com.watchstore.order.repository.OrderStatusHistoryRepository;
import com.watchstore.order.specification.AdminOrderSpecification;
import com.watchstore.payment.repository.PaymentRepository;
import com.watchstore.shipping.repository.ShipmentRepository;
import com.watchstore.user.entity.User;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true, isolation = Isolation.REPEATABLE_READ)
public class AdminOrderQueryService {

    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final OrderStatusHistoryRepository orderStatusHistoryRepository;
    private final PaymentRepository paymentRepository;
    private final ShipmentRepository shipmentRepository;
    private final OrderMapper orderMapper;
    private final OrderSerialDetailMapper orderSerialDetailMapper;

    // Lấy thống kê tổng quan đơn hàng.
    public AdminOrderStatsResponse getOrderStats() {
        return orderRepository.getAdminOrderStats();
    }

    // Lấy danh sách đơn hàng dành cho Admin/Staff.
    public PageResponse<AdminOrderListResponse> getOrders(AdminOrderFilterRequest filter) {
        validateFilter(filter);

        Pageable pageable = buildPageable(filter);

        // Truy vấn đơn hàng theo bộ lọc và phân trang.
        Page<Order> orderPage = orderRepository.findAll(
                AdminOrderSpecification.filter(filter), pageable);

        List<UUID> orderIds = orderPage.getContent().stream()
                .map(Order::getId)
                .toList();

        // Lấy tổng số lượng sản phẩm của từng đơn hàng.
        Map<UUID, Integer> quantityMap = getOrderQuantityMap(orderIds);

        // Chuyển entity sang DTO quản lý.
        List<AdminOrderListResponse> data = orderPage.getContent().stream()
                .map(order -> toListResponse(
                        order, quantityMap.getOrDefault(order.getId(), 0)))
                .toList();

        return PageResponse.<AdminOrderListResponse>builder()
                .data(data)
                .page(orderPage.getNumber())
                .size(orderPage.getSize())
                .totalElements(orderPage.getTotalElements())
                .build();
    }

    // Lấy chi tiết một đơn hàng bất kỳ dành cho Admin/Staff.
    public AdminOrderDetailResponse getOrderDetail(UUID orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Order not found"));

        // 1. Tải dữ liệu chi tiết của đơn hàng.
        var items = orderItemRepository.findByOrder_IdOrderByIdAsc(orderId);
        var payments = paymentRepository.findByOrder_IdOrderByCreatedAtDesc(orderId);
        var shipments = shipmentRepository.findByOrder_IdOrderByCreatedAtDesc(orderId);
        var histories = orderStatusHistoryRepository
                .findByOrder_IdOrderByCreatedAtAscIdAsc(orderId);

        // 2. Tái sử dụng mapper chi tiết đơn hàng hiện có.
        OrderDetailResponse detail = orderMapper.toDetailResponse(
                order, items, payments, shipments, histories);

        // 3. Bổ sung danh sách serial đã phân bổ cho từng dòng sản phẩm.
        orderSerialDetailMapper.enrichSerials(order, detail.getItems(), true);

        // 4. Mapping response dành riêng cho Admin/Staff.
        return AdminOrderDetailResponse.builder()
                .orderId(detail.getOrderId())
                .orderCode(detail.getOrderCode())
                .customer(toCustomerResponse(order.getUser()))
                .recipient(detail.getRecipient())
                .status(detail.getStatus())
                .paymentMethod(detail.getPaymentMethod())
                .paymentStatus(detail.getPaymentStatus())
                .subtotal(detail.getSubtotal())
                .discountAmount(detail.getDiscountAmount())
                .shippingFee(detail.getShippingFee())
                .totalAmount(detail.getTotalAmount())
                .totalQuantity(detail.getTotalQuantity())
                .shippingServiceId(detail.getShippingServiceId())
                .customerNote(detail.getCustomerNote())
                .cancellationReason(detail.getCancellationReason())
                .items(detail.getItems())
                .payments(detail.getPayments())
                .shipments(detail.getShipments())
                .statusHistory(detail.getStatusHistory())
                .expiresAt(detail.getExpiresAt())
                .confirmedAt(detail.getConfirmedAt())
                .shippedAt(detail.getShippedAt())
                .deliveredAt(detail.getDeliveredAt())
                .completedAt(detail.getCompletedAt())
                .cancelledAt(detail.getCancelledAt())
                .createdAt(detail.getCreatedAt())
                .updatedAt(detail.getUpdatedAt())
                .build();
    }

    // Chuyển đơn hàng sang DTO hiển thị danh sách quản lý.
    private AdminOrderListResponse toListResponse(Order order, int totalQuantity) {
        return AdminOrderListResponse.builder()
                .orderId(order.getId())
                .orderCode(order.getOrderCode())
                .customer(toCustomerResponse(order.getUser()))
                .recipientName(order.getRecipientName())
                .recipientPhone(order.getRecipientPhone())
                .status(order.getStatus())
                .paymentMethod(order.getPaymentMethod())
                .paymentStatus(order.getPaymentStatus())
                .totalQuantity(totalQuantity)
                .subtotal(order.getSubtotal())
                .discountAmount(order.getDiscountAmount())
                .shippingFee(order.getShippingFee())
                .totalAmount(order.getTotalAmount())
                .expiresAt(order.getExpiresAt())
                .createdAt(order.getCreatedAt())
                .updatedAt(order.getUpdatedAt())
                .build();
    }

    // Lấy thông tin tài khoản khách hàng.
    private OrderCustomerResponse toCustomerResponse(User user) {
        return OrderCustomerResponse.builder()
                .userId(user.getId())
                .fullName(user.getFullName())
                .email(user.getEmail())
                .build();
    }

    // Tính tổng số lượng sản phẩm theo từng đơn, tránh truy vấn N+1.
    private Map<UUID, Integer> getOrderQuantityMap(List<UUID> orderIds) {
        if (orderIds.isEmpty()) return Map.of();

        return orderItemRepository.findByOrder_IdInOrderByIdAsc(orderIds)
                .stream()
                .collect(Collectors.groupingBy(
                        item -> item.getOrder().getId(),
                        Collectors.summingInt(OrderItem::getQuantity)
                ));
    }

    // Kiểm tra khoảng thời gian lọc.
    private void validateFilter(AdminOrderFilterRequest filter) {
        if (filter.getFromDate() != null && filter.getToDate() != null
                && filter.getFromDate().isAfter(filter.getToDate())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Invalid order date range");
        }
    }

    // Thiết lập phân trang và sắp xếp.
    private Pageable buildPageable(AdminOrderFilterRequest filter) {
        String sort = filter.getSort() == null ? "newest" : filter.getSort();

        Sort sorting = switch (sort) {
            case "oldest" -> Sort.by(Sort.Direction.ASC, "createdAt", "id");
            case "total-asc" -> Sort.by(Sort.Direction.ASC, "totalAmount")
                    .and(Sort.by(Sort.Direction.DESC, "createdAt", "id"));
            case "total-desc" -> Sort.by(
                    Sort.Direction.DESC, "totalAmount", "createdAt", "id");
            default -> Sort.by(Sort.Direction.DESC, "createdAt", "id");
        };

        return PageRequest.of(filter.getPage(), filter.getSize(), sorting);
    }
}