package com.watchstore.dashboard.controller;

import com.watchstore.common.response.ApiResponse;
import com.watchstore.dashboard.dto.response.DashboardOverviewResponse;
import com.watchstore.dashboard.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/v1/admin/dashboard")
@RequiredArgsConstructor
public class DashboardController {
    private final DashboardService dashboardService;

    // tổng quan và chỉ mở danh sách đơn cho tài khoản có quyền xem đơn.
    @GetMapping("/overview")
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN', 'DASHBOARD_READ')")
    public DashboardOverviewResponse getOverview(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            Authentication authentication) {
        boolean canReadOrders = authentication.getAuthorities().stream().anyMatch(authority ->
                switch (authority.getAuthority()) {
                    case "ROLE_ADMIN", "ORDER_READ", "ORDER_MANAGE" -> true;
                    default -> false;
                });
        return dashboardService.getOverview(from, to, canReadOrders);
    }

    // Trả lỗi khi tham số ngày sai định dạng.
    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ResponseEntity<ApiResponse<Object>> invalidDate(MethodArgumentTypeMismatchException exception) {
        return ResponseEntity.badRequest().body(ApiResponse.error(400,
                "Ngày " + exception.getName() + " phải có định dạng yyyy-MM-dd."));
    }
}
