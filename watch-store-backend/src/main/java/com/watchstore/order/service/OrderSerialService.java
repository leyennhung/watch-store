package com.watchstore.order.service;

import com.watchstore.inventory.service.InventoryService;
import com.watchstore.order.dto.request.OrderSerialAssignRequest;
import com.watchstore.order.dto.request.OrderSerialFilterRequest;
import com.watchstore.order.dto.response.OrderItemSerialResponse;
import com.watchstore.order.dto.response.OrderSerialResponse;
import com.watchstore.order.entity.Order;
import com.watchstore.order.entity.OrderItem;
import com.watchstore.order.repository.OrderRepository;
import com.watchstore.order.repository.OrderItemRepository;
import com.watchstore.order.repository.OrderItemSerialRepository;
import com.watchstore.product.dto.response.PageResponse;
import com.watchstore.product.entity.SerialNumber;
import com.watchstore.product.enums.SerialNumberStatus;
import com.watchstore.product.repository.SerialNumberRepository;
import com.watchstore.shipping.repository.ShipmentRepository;
import com.watchstore.security.util.SecurityUtils;
import com.watchstore.user.entity.User;
import com.watchstore.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class OrderSerialService {

    private static final String CAN_MANAGE =
            "hasRole('ADMIN') or (hasRole('STAFF') and hasAuthority('ORDER_MANAGE'))";

    private static final String CAN_READ =
            "hasRole('ADMIN') or (hasRole('STAFF') and hasAnyAuthority('ORDER_READ', 'ORDER_MANAGE'))";

    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final OrderItemSerialRepository orderItemSerialRepository;
    private final SerialNumberRepository serialNumberRepository;
    private final ShipmentRepository shipmentRepository;
    private final UserRepository userRepository;

    private final InventoryService inventoryService;
    private final OrderSerialPolicy orderSerialPolicy;

    // ==================== TRUY VẤN SERIAL ====================

    // Lấy danh sách serial có thể phân bổ cho dòng sản phẩm.
    @PreAuthorize(CAN_MANAGE)
    @Transactional(readOnly = true)
    public PageResponse<OrderSerialResponse> getAvailableSerials(
            UUID orderId, Long itemId, OrderSerialFilterRequest filter) {

        Order order = getOrder(orderId);
        OrderItem item = getOrderItem(orderId, itemId);

        validateManagement(order, true);

        String q = filter.getQ() == null || filter.getQ().isBlank()
                ? null : filter.getQ().trim();

        PageRequest pageable = PageRequest.of(
                filter.getPage(), filter.getSize(),
                Sort.by(Sort.Direction.ASC, "id"));

        Page<SerialNumber> page = serialNumberRepository.findAvailableSerials(
                item.getVariant().getId(),
                SerialNumberStatus.IN_STOCK, q, pageable);

        return PageResponse.<OrderSerialResponse>builder()
                .data(page.getContent().stream().map(this::mapSerial).toList())
                .page(page.getNumber())
                .size(page.getSize())
                .totalElements(page.getTotalElements())
                .build();
    }

    // Lấy các serial đang được phân bổ cho dòng sản phẩm.
    @PreAuthorize(CAN_READ)
    @Transactional(readOnly = true)
    public OrderItemSerialResponse getAssignedSerials(UUID orderId, Long itemId) {
        return buildResponse(getOrderItem(orderId, itemId));
    }

    // ==================== GÁN SERIAL ====================

    @PreAuthorize(CAN_MANAGE)
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public OrderItemSerialResponse assignSerials(
            UUID orderId, Long itemId, OrderSerialAssignRequest request) {

        // 1. Khóa đơn và kiểm tra điều kiện phân bổ.
        Order order = lockOrder(orderId);
        OrderItem item = getOrderItem(orderId, itemId);
        validateManagement(order, true);

        // 2. Tái sử dụng nghiệp vụ phân bổ trong InventoryService.
        inventoryService.assignSerials(itemId, request.getSerialIds(), getCurrentActor());

        // 3. Đồng bộ dữ liệu và trả kết quả mới nhất.
        orderItemSerialRepository.flush();
        return buildResponse(item);
    }

    // ==================== THU HỒI SERIAL ====================

    @PreAuthorize(CAN_MANAGE)
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public OrderItemSerialResponse releaseSerial(
            UUID orderId, Long itemId, Long serialId, String reason) {

        // 1. Khóa đơn và kiểm tra còn được phép thay đổi serial.
        Order order = lockOrder(orderId);
        OrderItem item = getOrderItem(orderId, itemId);
        validateManagement(order, false);

        // 2. Thu hồi serial, giữ nguyên số lượng tồn kho đã reserve.
        inventoryService.releaseSerials(itemId, List.of(serialId),
                getCurrentActor(), reason);

        // 3. Trả danh sách serial sau khi thu hồi.
        orderItemSerialRepository.flush();
        return buildResponse(item);
    }

    // ==================== KIỂM TRA NGHIỆP VỤ ====================

    // Kiểm tra điều kiện quản lý serial trước khi bàn giao vận chuyển.
    private void validateManagement(Order order, boolean validatePayment) {
        orderSerialPolicy.validateOrder(order);

        if (validatePayment) {
            orderSerialPolicy.validatePayment(order);
        }

        // Chỉ chặn khi có vận đơn hoạt động hoặc chưa đối soát.
        if (shipmentRepository.existsBlockingShipment(order.getId())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Serial numbers cannot be changed while "
                            + "an active or unresolved shipment exists");
        }
    }

    private Order getOrder(UUID orderId) {
        return orderRepository.findById(orderId)
                .orElseThrow(() -> notFound("Order not found"));
    }

    private Order lockOrder(UUID orderId) {
        return orderRepository.findByIdForUpdate(orderId)
                .orElseThrow(() -> notFound("Order not found"));
    }

    private OrderItem getOrderItem(UUID orderId, Long itemId) {
        return orderItemRepository.findByIdAndOrder_Id(itemId, orderId)
                .orElseThrow(() -> notFound("Order item not found"));
    }

    private User getCurrentActor() {
        String userId = SecurityUtils.getCurrentUserId();

        if (userId == null || userId.isBlank()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED,
                    "Authentication required");
        }

        return userRepository.findById(UUID.fromString(userId))
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED, "User not found"));
    }

    // ==================== MAPPING RESPONSE ====================

    private OrderItemSerialResponse buildResponse(OrderItem item) {
        List<OrderSerialResponse> serials = orderItemSerialRepository
                .findActiveAssignments(item.getId()).stream()
                .map(a -> mapSerial(a.getSerialNumber()))
                .toList();

        return OrderItemSerialResponse.builder()
                .orderId(item.getOrder().getId())
                .orderItemId(item.getId())
                .variantId(item.getVariant().getId())
                .quantity(item.getQuantity())
                .assignedQuantity(serials.size())
                .remainingQuantity(Math.max(item.getQuantity() - serials.size(), 0))
                .serials(serials)
                .build();
    }

    private OrderSerialResponse mapSerial(SerialNumber serial) {
        return OrderSerialResponse.builder()
                .serialId(serial.getId())
                .serialNumber(serial.getSerialNumber())
                .status(serial.getStatus())
                .build();
    }

    private ResponseStatusException notFound(String message) {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, message);
    }
}