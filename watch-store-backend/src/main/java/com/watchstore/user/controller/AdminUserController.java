package com.watchstore.user.controller;
import com.watchstore.product.dto.response.PageResponse;
import com.watchstore.order.dto.request.OrderFilterRequest;
import com.watchstore.user.dto.request.UpdateStaffPermissionsRequest;
import com.watchstore.user.dto.request.UpdateUserRoleRequest;
import com.watchstore.user.dto.request.UpdateUserStatusRequest;
import com.watchstore.user.dto.request.UserFilterRequest;
import com.watchstore.user.dto.response.*;
import com.watchstore.user.service.AdminUserService;
import com.watchstore.user.service.CustomerOrderHistoryService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/mgmt/users")
@RequiredArgsConstructor
@Validated
public class AdminUserController {

    private final AdminUserService adminUserService;
    private final CustomerOrderHistoryService customerOrderHistoryService;

    // DANH SÁCH KHÁCH HÀNG
    @GetMapping("/customers")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<PageResponse<AdminUserListResponse>> getCustomers(@ModelAttribute UserFilterRequest request) {
        return ResponseEntity.ok(adminUserService.getCustomers(request));
    }

    // DANH SÁCH NHÂN VIÊN
    @GetMapping("/staff")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<PageResponse<AdminUserListResponse>> getStaff(@ModelAttribute UserFilterRequest request) {
        return ResponseEntity.ok(adminUserService.getStaff(request));
    }

    // UPDATE STATUS
    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<UpdateUserStatusResponse> updateUserStatus(
            @PathVariable UUID id,
            @Valid @RequestBody UpdateUserStatusRequest request,
            Authentication authentication) {
        return ResponseEntity.ok(adminUserService.updateStatus(id, request, authentication));
    }

    // DETAIL CUSTOMER
    @GetMapping("/customers/{id}")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<AdminCustomerDetailResponse> getCustomerDetail(@PathVariable UUID id) {
        return ResponseEntity.ok(adminUserService.getCustomerById(id));
    }

    // Lấy đơn hàng phân trang và thống kê chi tiêu của khách.
    @GetMapping("/customers/{id}/orders")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public CustomerOrderHistoryResponse getCustomerOrders(
            @PathVariable UUID id, @Valid @ModelAttribute OrderFilterRequest filter) {
        return customerOrderHistoryService.getHistory(id, filter);
    }

    // DETAIL STAFF
    @GetMapping("/staff/{id}")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<AdminStaffDetailResponse> getStaffDetail(@PathVariable UUID id) {
        return ResponseEntity.ok(adminUserService.getById(id));
    }

    // UPDATE ROLE
    @PutMapping("/{id}/roles")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<UpdateUserRoleResponse> updateRole(
            @PathVariable UUID id,
            @Valid @RequestBody UpdateUserRoleRequest request,
            Authentication authentication
    ) {
        return ResponseEntity.ok(adminUserService.updateRole(id, request, authentication));
    }

    //UPDATE PERMISSION
    @PutMapping("/staff/{id}/permissions")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<AdminStaffDetailResponse> updateStaffPermissions(
            @PathVariable UUID id,
            @Valid @RequestBody UpdateStaffPermissionsRequest request,
            Authentication authentication
    ) {
        return ResponseEntity.ok(adminUserService.updateStaffPermissions(id, request, authentication));
    }
}
