package com.watchstore.order.service;

import com.watchstore.order.dto.request.OrderFilterRequest;
import com.watchstore.order.dto.response.*;
import com.watchstore.order.entity.Order;
import com.watchstore.order.entity.OrderItem;
import com.watchstore.order.mapper.OrderMapper;
import com.watchstore.order.mapper.OrderSerialDetailMapper;
import com.watchstore.order.repository.OrderRepository;
import com.watchstore.order.repository.OrderItemRepository;
import com.watchstore.order.repository.OrderStatusHistoryRepository;
import com.watchstore.payment.repository.PaymentRepository;
import com.watchstore.product.service.ProductReviewService;
import com.watchstore.shipping.repository.ShipmentRepository;
import jakarta.persistence.criteria.Predicate;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true, isolation = Isolation.REPEATABLE_READ)
public class OrderQueryService {

    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final OrderStatusHistoryRepository orderStatusHistoryRepository;
    private final PaymentRepository paymentRepository;
    private final ShipmentRepository shipmentRepository;
    private final OrderMapper orderMapper;
    private final OrderSerialDetailMapper orderSerialDetailMapper;
    private final ProductReviewService productReviewService;

    // Lấy danh sách đơn hàng của khách hàng hiện tại.
    public PageResponse<OrderListResponse> getOrders(UUID userId, OrderFilterRequest filter) {

        // 1. Phân trang và sắp xếp đơn hàng mới nhất trước.
        Pageable pageable = PageRequest.of(filter.getPage(), filter.getSize(),
                Sort.by(Sort.Direction.DESC, "createdAt", "id"));

        // 2. Truy vấn đơn hàng theo chủ sở hữu và điều kiện lọc.
        Page<Order> orderPage = orderRepository.findAll(
                buildSpecification(userId, filter), pageable);

        // 3. Lấy danh sách ID của các đơn hàng trong trang.
        List<UUID> orderIds = orderPage.getContent().stream()
                .map(Order::getId)
                .toList();

        // 4. Lấy toàn bộ sản phẩm của các đơn hàng trong một truy vấn.
        Map<UUID, List<OrderItem>> itemsByOrder = orderIds.isEmpty()
                ? Map.of()
                : orderItemRepository.findByOrder_IdInOrderByIdAsc(orderIds)
                .stream()
                .collect(Collectors.groupingBy(item -> item.getOrder().getId()));

        // 5. Chuyển dữ liệu sang response.
        List<OrderListResponse> data = orderPage.getContent().stream()
                .map(order -> orderMapper.toListResponse(order,
                        itemsByOrder.getOrDefault(order.getId(), List.of())))
                .toList();
        productReviewService.enrichOrderList(data);

        // 6. Trả kết quả phân trang.
        return PageResponse.<OrderListResponse>builder()
                .data(data)
                .page(orderPage.getNumber())
                .size(orderPage.getSize())
                .totalElements(orderPage.getTotalElements())
                .build();
    }

    // Lấy chi tiết đơn hàng của khách hàng hiện tại.
    public OrderDetailResponse getOrderDetail(UUID userId, UUID orderId) {

        // 1. Kiểm tra đơn hàng tồn tại và thuộc về khách hàng.
        Order order = orderRepository.findByIdAndUser_Id(orderId, userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Order not found"));

        // 2. Lấy sản phẩm, thanh toán, vận đơn và lịch sử trạng thái.
        var items = orderItemRepository.findByOrder_IdOrderByIdAsc(orderId);
        var payments = paymentRepository.findByOrder_IdOrderByCreatedAtDesc(orderId);
        var shipments = shipmentRepository.findByOrder_IdOrderByCreatedAtDesc(orderId);
        var histories = orderStatusHistoryRepository
                .findByOrder_IdOrderByCreatedAtAscIdAsc(orderId);

        // Mapping thông tin chi tiết đơn hàng.
        OrderDetailResponse detail = orderMapper.toDetailResponse(
                order, items, payments, shipments, histories);

// Chỉ bổ sung serial khi Customer đủ điều kiện xem.
        orderSerialDetailMapper.enrichSerials(order, detail.getItems(), false);
        productReviewService.enrichOrderItems(order, detail.getItems());

        return detail;
    }

    // Xây dựng điều kiện lọc đơn hàng của khách hàng.
    private Specification<Order> buildSpecification(UUID userId, OrderFilterRequest filter) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            // Bắt buộc giới hạn dữ liệu theo chủ sở hữu.
            predicates.add(cb.equal(root.get("user").get("id"), userId));

            if (filter.getStatus() != null) {
                predicates.add(cb.equal(root.get("status"), filter.getStatus()));
            }

            if (filter.getPaymentStatus() != null) {
                predicates.add(cb.equal(root.get("paymentStatus"), filter.getPaymentStatus()));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }
}
