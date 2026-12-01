package com.watchstore.order.controller;

import com.watchstore.order.dto.request.AdminOrderFilterRequest;
import com.watchstore.order.dto.response.AdminOrderDetailResponse;
import com.watchstore.order.dto.response.AdminOrderListResponse;
import com.watchstore.order.dto.response.AdminOrderStatsResponse;
import com.watchstore.order.dto.response.PageResponse;
import com.watchstore.order.service.AdminOrderQueryService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/mgmt/orders")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN') or hasAnyAuthority('ORDER_READ', 'ORDER_MANAGE')")
public class AdminOrderController {

    private final AdminOrderQueryService adminOrderQueryService;

    // Lấy thống kê tổng quan đơn hàng.
    @GetMapping("/stats")
    public AdminOrderStatsResponse getOrderStats() {
        return adminOrderQueryService.getOrderStats();
    }

    // Lấy danh sách đơn hàng có phân trang và bộ lọc.
    @GetMapping
    public PageResponse<AdminOrderListResponse> getOrders(
            @Valid @ModelAttribute AdminOrderFilterRequest filter) {
        return adminOrderQueryService.getOrders(filter);
    }

    // Lấy chi tiết đơn hàng theo ID.
    @GetMapping("/{orderId}")
    public AdminOrderDetailResponse getOrderDetail(@PathVariable UUID orderId) {
        return adminOrderQueryService.getOrderDetail(orderId);
    }
}