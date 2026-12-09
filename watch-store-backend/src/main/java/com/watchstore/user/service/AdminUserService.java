package com.watchstore.user.service;

import com.watchstore.auth.entity.SessionStatus;
import com.watchstore.auth.entity.UserSession;
import com.watchstore.auth.repository.UserSessionRepository;
import com.watchstore.auth.service.SecurityAuditService;
import com.watchstore.product.dto.response.PageResponse;
import com.watchstore.role.entity.Permission;
import com.watchstore.role.entity.Role;
import com.watchstore.role.repository.PermissionRepository;
import com.watchstore.role.repository.RoleRepository;
import com.watchstore.security.service.AuthCacheService;
import com.watchstore.user.dto.request.UpdateStaffPermissionsRequest;
import com.watchstore.user.dto.request.UpdateUserRoleRequest;
import com.watchstore.user.dto.request.UpdateUserStatusRequest;
import com.watchstore.user.dto.request.UserFilterRequest;
import com.watchstore.user.dto.response.*;
import com.watchstore.user.entity.User;
import com.watchstore.user.entity.UserStatus;
import com.watchstore.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class AdminUserService {

    private final UserRepository userRepository;
    private final AuthCacheService authCacheService;
    private final SecurityAuditService securityAuditService;
    private final UserSessionRepository userSessionRepository;
    private final RoleRepository roleRepository;
    private final PermissionRepository permissionRepository;

    public PageResponse<AdminUserListResponse> getCustomers(UserFilterRequest request) {
        Pageable pageable = buildPageable(request);
        Page<User> result = userRepository.findCustomersForAdmin(
                request.getStatus(),
                normalizeKeyword(request.getKeyword()),
                pageable
        );

        return toPageResponse(result);
    }

    public PageResponse<AdminUserListResponse> getStaff(UserFilterRequest request) {
        Pageable pageable = buildPageable(request);
        Page<User> result = userRepository.findStaffForAdmin(
                request.getStatus(),
                normalizeKeyword(request.getKeyword()),
                pageable
        );

        return toPageResponse(result);
    }

    private Pageable buildPageable(UserFilterRequest request) {
        int page = Math.max(request.getPage(), 0);
        int size = Math.min(Math.max(request.getSize(), 1), 100);

        Sort.Direction direction = "asc".equalsIgnoreCase(request.getSort())
                        ? Sort.Direction.ASC
                        : Sort.Direction.DESC;

        return PageRequest.of(page, size, Sort.by(direction, "createdAt", "id"));
    }

    private String normalizeKeyword(String keyword) {
        if (keyword == null || keyword.isBlank()) {
            return null;
        }
        return "%" + keyword.trim().toLowerCase(Locale.ROOT) + "%";
    }

    private PageResponse<AdminUserListResponse> toPageResponse(Page<User> result) {
        return PageResponse.<AdminUserListResponse>builder()
                .data(result.getContent()
                                .stream()
                                .map(this::toResponse)
                                .toList()
                )
                .page(result.getNumber())
                .size(result.getSize())
                .totalElements(result.getTotalElements())
                .build();
    }

    private AdminUserListResponse toResponse(User user) {
        return AdminUserListResponse.builder()
                .id(user.getId())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .phone(user.getPhone())
                .status(user.getStatus().name())
                .emailVerified(user.isEmailVerified())
                .roles(user.getRoles()
                                .stream()
                                .map(role -> role.getName())
                                .collect(Collectors.toSet())
                )
                .createdAt(user.getCreatedAt())
                .lastLoginAt(user.getLastLoginAt())
                .build();
    }

    @Transactional
    public UpdateUserStatusResponse updateStatus(
            UUID userId,
            UpdateUserStatusRequest request,
            Authentication authentication
    ) {
        UserStatus newStatus = request.getStatus();

        // 1. Chỉ cho phép khóa và mở khóa
        if (newStatus != UserStatus.LOCKED
                && newStatus != UserStatus.ACTIVE) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Chỉ hỗ trợ trạng thái ACTIVE hoặc LOCKED"
            );
        }

        String reason = request.getReason().trim();

        // 2. Xác định ADMIN đang thực hiện
        if (authentication == null
                || !authentication.isAuthenticated()) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Chưa xác thực"
            );
        }

        if (authentication == null
                || !authentication.isAuthenticated()
                || !(authentication.getPrincipal() instanceof User principal)) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Chưa xác thực"
            );
        }

        User admin = userRepository.findById(principal.getId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "Không tìm thấy tài khoản quản trị"
                ));

        boolean currentUserIsAdmin = admin.getRoles().stream()
                .anyMatch(role -> "ADMIN".equals(role.getName()));

        if (!currentUserIsAdmin
                || admin.getStatus() != UserStatus.ACTIVE) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Không có quyền thay đổi trạng thái tài khoản"
            );
        }

        // 3. Tìm tài khoản cần khóa/mở khóa
        User target = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Không tìm thấy tài khoản"
                ));

        // 4. Không cho phép tự thay đổi trạng thái
        if (admin.getId().equals(target.getId())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Không thể thay đổi trạng thái tài khoản của chính mình"
            );
        }

        // 5. Không cho phép khóa/mở khóa ADMIN
        boolean targetIsAdmin = target.getRoles().stream()
                .anyMatch(role -> "ADMIN".equals(role.getName()));

        if (targetIsAdmin) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Không được thay đổi trạng thái tài khoản ADMIN"
            );
        }

        // 6. Chỉ cho phép CUSTOMER và STAFF
        boolean allowedRole = target.getRoles().stream()
                .anyMatch(role ->
                        "CUSTOMER".equals(role.getName())
                                || "STAFF".equals(role.getName())
                );

        if (!allowedRole) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Tài khoản không thuộc CUSTOMER hoặc STAFF"
            );
        }

        UserStatus oldStatus = target.getStatus();

        // 7. Kiểm tra trạng thái hợp lệ
        if (oldStatus == newStatus) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Tài khoản đã ở trạng thái yêu cầu"
            );
        }

        if (newStatus == UserStatus.LOCKED
                && oldStatus != UserStatus.ACTIVE) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Chỉ có thể khóa tài khoản đang ACTIVE"
            );
        }

        if (newStatus == UserStatus.ACTIVE
                && oldStatus != UserStatus.LOCKED) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Chỉ có thể mở khóa tài khoản đang LOCKED"
            );
        }

        // 8. Cập nhật trạng thái
        LocalDateTime now = LocalDateTime.now();

        target.setStatus(newStatus);
        target.setLockedUntil(null);
        target.setFailedLoginAttempts(0);
        target.setUpdatedAt(now);

        // 9. Thu hồi mọi session/token khi KHÓA
        List<UUID> sessionIds = List.of();

        if (newStatus == UserStatus.LOCKED) {
            sessionIds = userSessionRepository
                    .findByUser_IdAndStatus(
                            target.getId(),
                            SessionStatus.ACTIVE
                    )
                    .stream()
                    .map(UserSession::getId)
                    .toList();

            securityAuditService.revokeAllSessions(target, "Admin khoá tài khoản: " + reason);
        }

        // 10. Ghi nhật ký thao tác ADMIN
        securityAuditService.recordAdminStatusChange(
                target,
                admin,
                oldStatus,
                newStatus,
                reason
        );

        userRepository.save(target);

        // 11. Đồng bộ Redis sau khi transaction commit
        String email = target.getEmail();
        List<UUID> revokedSessionIds = sessionIds;

        TransactionSynchronizationManager.registerSynchronization(
                new TransactionSynchronization() {
                    @Override
                    public void afterCommit() {

                        // Xóa cache User và authVersion cũ
                        authCacheService.evictUser(email);

                        // Đánh dấu các session đã bị thu hồi
                        for (UUID sessionId : revokedSessionIds) {
                            authCacheService.revokeSession(sessionId);
                        }
                    }
                }
        );

        return UpdateUserStatusResponse.builder()
                .id(target.getId())
                .email(target.getEmail())
                .fullName(target.getFullName())
                .status(target.getStatus())
                .build();
    }

    // DETAIL CUSTOMER
    @Transactional(readOnly = true)
    public AdminCustomerDetailResponse getCustomerById(UUID id) {

        // 1. Lấy thông tin tài khoản và roles
        User user = userRepository.findDetailById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Không tìm thấy khách hàng"
                ));

        // 2. Kiểm tra tài khoản thuộc CUSTOMER
        boolean isCustomer = user.getRoles().stream()
                .anyMatch(role -> "CUSTOMER".equals(role.getName()));

        // Không cho phép lấy ADMIN hoặc STAFF qua API CUSTOMER
        boolean isStaffOrAdmin = user.getRoles().stream()
                .anyMatch(role ->
                        "STAFF".equals(role.getName())
                                || "ADMIN".equals(role.getName())
                );

        if (!isCustomer || isStaffOrAdmin) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Không tìm thấy khách hàng"
            );
        }

        // 3. Danh sách vai trò
        List<String> roles = user.getRoles().stream()
                .map(Role::getName)
                .sorted()
                .toList();

        // 4. Lấy 10 phiên đăng nhập gần nhất
        List<AdminCustomerDetailResponse.LoginSessionInfo> sessions =
                userSessionRepository
                        .findTop10ByUser_IdOrderByCreatedAtDesc(id)
                        .stream()
                        .map(this::mapCustomerSession)
                        .toList();

        // 5. Trả về thông tin chi tiết CUSTOMER
        return AdminCustomerDetailResponse.builder()
                .id(user.getId())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .phone(user.getPhone())
                .status(user.getStatus())
                .emailVerified(user.isEmailVerified())
                .roles(roles)
                .createdAt(user.getCreatedAt())
                .lastLoginAt(user.getLastLoginAt())
                .loginSessions(sessions)
                .build();
    }

    private AdminCustomerDetailResponse.LoginSessionInfo mapCustomerSession(UserSession session) {
        return AdminCustomerDetailResponse.LoginSessionInfo.builder()
                .id(session.getId())
                .createdAt(session.getCreatedAt())
                .lastUsedAt(session.getLastUsedAt())
                .expiresAt(session.getExpiresAt())
                .status(session.getStatus().name())
                .ipAddress(session.getIpAddress())
                .userAgent(session.getUserAgent())
                .build();
    }

    // Detail staff
    @Transactional(readOnly = true)
    public AdminStaffDetailResponse getById(UUID id) {
        User user = userRepository.findDetailById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Không tìm thấy nhân viên"
                ));

        boolean isStaff = user.getRoles().stream()
                .anyMatch(role -> "STAFF".equals(role.getName()));

        if (!isStaff) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Không tìm thấy nhân viên"
            );
        }

        List<String> roles = user.getRoles().stream()
                .map(Role::getName)
                .sorted()
                .toList();

        List<AdminStaffDetailResponse.PermissionInfo> permissions =
                user.getPermissions().stream()
                        .sorted(Comparator.comparing(Permission::getName))
                        .map(permission -> AdminStaffDetailResponse.PermissionInfo.builder()
                                .id(permission.getId())
                                .name(permission.getName())
                                .description(permission.getDescription())
                                .build())
                        .toList();

        List<AdminStaffDetailResponse.LoginSessionInfo> sessions =
                userSessionRepository.findTop10ByUser_IdOrderByCreatedAtDesc(id)
                        .stream()
                        .map(this::mapSession)
                        .toList();

        return AdminStaffDetailResponse.builder()
                .id(user.getId())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .phone(user.getPhone())
                .status(user.getStatus())
                .emailVerified(user.isEmailVerified())
                .roles(roles)
                .createdAt(user.getCreatedAt())
                .lastLoginAt(user.getLastLoginAt())
                .permissions(permissions)
                .loginSessions(sessions)
                .build();
    }

    private AdminStaffDetailResponse.LoginSessionInfo mapSession(UserSession session) {
        return AdminStaffDetailResponse.LoginSessionInfo.builder()
                .id(session.getId())
                .createdAt(session.getCreatedAt())
                .lastUsedAt(session.getLastUsedAt())
                .expiresAt(session.getExpiresAt())
                .status(session.getStatus().name())
                .ipAddress(session.getIpAddress())
                .userAgent(session.getUserAgent())
                .build();
    }

    // UPDATE ROLE
    @Transactional
    public UpdateUserRoleResponse updateRole(UUID userId, UpdateUserRoleRequest request, Authentication authentication) {
        User admin = requireActiveAdmin(authentication);
        String roleName = request.getRole().trim().toUpperCase(Locale.ROOT);
        if (!Set.of("CUSTOMER", "STAFF").contains(roleName)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Chỉ hỗ trợ CUSTOMER hoặc STAFF");
        }

        User target = userRepository.findDetailById(userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Không tìm thấy tài khoản"));

        if (admin.getId().equals(target.getId())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN, "Không thể tự thay đổi vai trò");
        }

        Set<String> currentRoles = target.getRoles().stream().map(Role::getName).collect(Collectors.toSet());

        if (currentRoles.contains("ADMIN")) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN, "Không được thay đổi vai trò ADMIN");
        }

        if (!currentRoles.contains("CUSTOMER") && !currentRoles.contains("STAFF")) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Tài khoản không thuộc CUSTOMER hoặc STAFF");
        }

        if (currentRoles.size() == 1 && currentRoles.contains(roleName)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Tài khoản đã có vai trò này");
        }
        Role newRole = roleRepository.findByName(roleName)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Không tìm thấy vai trò"));
        target.getRoles().clear();
        target.getRoles().add(newRole);
        // CUSTOMER không được giữ permission của STAFF
        if ("CUSTOMER".equals(roleName)) {
            target.getPermissions().clear();
        }
        target.setUpdatedAt(LocalDateTime.now());
        invalidateAuthorization(target);
        userRepository.save(target);
        return UpdateUserRoleResponse.builder()
                .id(target.getId())
                .email(target.getEmail())
                .fullName(target.getFullName())
                .roles(target.getRoles().stream().map(Role::getName).sorted().toList())
                .build();
    }

    // UPDATE PERMISSION
    @Transactional
    public AdminStaffDetailResponse updateStaffPermissions(UUID userId, UpdateStaffPermissionsRequest request, Authentication authentication) {
        User admin = requireActiveAdmin(authentication);
        User target = userRepository.findDetailById(userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Không tìm thấy tài khoản"
                ));

        if (admin.getId().equals(target.getId())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN, "Không thể tự cập nhật quyền"
            );
        }

        boolean isStaff = target.getRoles().stream()
                .anyMatch(role -> "STAFF".equals(role.getName()));
        boolean isAdmin = target.getRoles().stream()
                .anyMatch(role -> "ADMIN".equals(role.getName()));
        if (!isStaff || isAdmin) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN, "Chỉ được cập nhật quyền của STAFF");
        }

        Set<Long> ids = request.getPermissionIds();
        List<Permission> permissions = permissionRepository.findAllById(ids);

        if (permissions.size() != ids.size()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Danh sách chứa quyền không tồn tại");
        }

        Set<Long> currentIds = target.getPermissions().stream()
                .map(Permission::getId).collect(Collectors.toSet());

        if (currentIds.equals(ids)) return getById(userId);
        target.getPermissions().clear();
        target.getPermissions().addAll(permissions);
        target.setUpdatedAt(LocalDateTime.now());
        invalidateAuthorization(target);
        userRepository.save(target);

        return getById(userId);
    }

    // Kiểm tra phải là ADMIN
    private User requireActiveAdmin(Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()
                || !(authentication.getPrincipal() instanceof User principal)) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Chưa xác thực");
        }

        User admin = userRepository.findDetailById(principal.getId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED, "Không tìm thấy tài khoản quản trị"));

        boolean isAdmin = admin.getRoles().stream().anyMatch(role -> "ADMIN".equals(role.getName()));

        if (!isAdmin || admin.getStatus() != UserStatus.ACTIVE) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN, "Không có quyền quản lý tài khoản");
        }

        return admin;
    }

    // thu hồi phiên đăng nhập cũ
    private void invalidateAuthorization(User target) {
        List<UUID> sessionIds = userSessionRepository
                .findByUser_IdAndStatus(target.getId(), SessionStatus.ACTIVE)
                .stream()
                .map(UserSession::getId)
                .toList();

        securityAuditService.revokeAllSessions(target, "Quản trị viên thay đổi vai trò hoặc quyền truy cập");

        String email = target.getEmail();

        TransactionSynchronizationManager.registerSynchronization(
                new TransactionSynchronization() {
                    @Override
                    public void afterCommit() {
                        authCacheService.evictUser(email);
                        sessionIds.forEach(authCacheService::revokeSession);
                    }
                }
        );
    }
}
