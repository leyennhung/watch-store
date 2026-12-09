package com.watchstore.order.controller;

import com.watchstore.order.dto.request.AdminOrderFilterRequest;
import com.watchstore.order.dto.request.OrderCancelRequest;
import com.watchstore.order.dto.request.ReviewOrderReturnRequest;
import com.watchstore.order.dto.response.*;
import com.watchstore.order.service.*;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/mgmt/orders")
@RequiredArgsConstructor
public class AdminOrderController {

    private final AdminOrderQueryService adminOrderQueryService;
    private final OrderLifecycleService orderLifecycleService;
    private final OrderCancellationService orderCancellationService;
    private final OrderCompletionService orderCompletionService;
    private final OrderReturnService orderReturnService;
    private final OrderReturnRequestService orderReturnRequestService;
    private final CustomerReturnShippingService customerReturnShippingService;

    // Lấy thống kê tổng quan đơn hàng.
    @GetMapping("/stats")
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN', 'ORDER_READ', 'ORDER_MANAGE')")
    public AdminOrderStatsResponse getOrderStats() {
        return adminOrderQueryService.getOrderStats();
    }

    // Lấy danh sách đơn hàng có phân trang và bộ lọc.
    @GetMapping
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN', 'ORDER_READ', 'ORDER_MANAGE')")
    public PageResponse<AdminOrderListResponse> getOrders(
            @Valid @ModelAttribute AdminOrderFilterRequest filter) {
        return adminOrderQueryService.getOrders(filter);
    }

    // Lấy chi tiết đơn hàng theo ID.
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN', 'ORDER_READ', 'ORDER_MANAGE')")
    @GetMapping("/{orderId}")
    public AdminOrderDetailResponse getOrderDetail(@PathVariable UUID orderId) {
        return adminOrderQueryService.getOrderDetail(orderId);
    }

    // Admin/Staff xác nhận đơn hàng.
    @PostMapping("/{orderId}/confirm")
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN', 'ORDER_MANAGE')")
    public OrderActionResponse confirmOrder(@PathVariable UUID orderId) {
        return orderLifecycleService.confirmOrder(orderId);
    }

    // Admin/Staff hủy đơn hàng chưa bàn giao.
    @PostMapping("/{orderId}/cancel")
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN', 'ORDER_MANAGE')")
    public OrderActionResponse cancelOrder(@PathVariable UUID orderId,
                                           @Valid @RequestBody OrderCancelRequest request) {
        return orderCancellationService.cancelAdminOrder(orderId, request);
    }

    @PostMapping("/{orderId}/complete")
    public OrderActionResponse complete(@PathVariable UUID orderId) {
        return orderCompletionService.completeAdmin(orderId);
    }

    @PostMapping("/{orderId}/returns/receive")
    public OrderActionResponse receiveReturn(@PathVariable UUID orderId,
                                             @Valid @RequestBody com.watchstore.order.dto.request.OrderReturnReceiveRequest request) {
        return orderReturnService.receive(orderId, request);
    }

    @GetMapping("/{orderId}/return-request")
    public OrderReturnRequestResponse get(@PathVariable UUID orderId) {
        return orderReturnRequestService.getAdmin(orderId);
    }

    @PatchMapping("/{orderId}/return-request")
    public OrderReturnRequestResponse review(
            @PathVariable UUID orderId,
            @Valid @RequestBody ReviewOrderReturnRequest input
    ) {
        return customerReturnShippingService.review(orderId, input);
    }

    @PostMapping("/{orderId}/return-request/shipment/sync")
    public OrderReturnRequestResponse syncReturnShipment(@PathVariable UUID orderId) {
        return customerReturnShippingService.sync(orderId);
    }
    @PostMapping("/{orderId}/return-request/receive")
    public OrderActionResponse receiveCustomerReturn(
            @PathVariable UUID orderId,
            @Valid @RequestBody com.watchstore.order.dto.request.OrderReturnReceiveRequest request
    ) {
        return orderReturnService.receiveCustomerReturn(orderId, request);
    }


}
