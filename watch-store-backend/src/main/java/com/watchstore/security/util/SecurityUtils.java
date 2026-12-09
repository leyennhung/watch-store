package com.watchstore.security.util;

import com.watchstore.security.constant.RoleConstants;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;

import java.util.Collection;
import java.util.Collections;

public final class SecurityUtils {

    private SecurityUtils() {
    }

    // Lấy Authentication hiện tại
    public static Authentication getAuthentication() {
        return SecurityContextHolder.getContext().getAuthentication();
    }

    // Kiểm tra người dùng đã đăng nhập hay chưa
    public static boolean isAuthenticated() {
        Authentication authentication = getAuthentication();

        return authentication != null
                && authentication.isAuthenticated()
                && !(authentication instanceof AnonymousAuthenticationToken);
    }

    // Lấy userId từ Authentication
    // Trong JwtAuthenticationFilter, principal hiện tại là User entity.
    public static String getCurrentUserId() {
        Authentication authentication = getAuthentication();

        if (!isAuthenticated()) {
            return null;
        }

        Object principal = authentication.getPrincipal();

        if (principal instanceof com.watchstore.user.entity.User user) {
            return user.getId() != null
                    ? user.getId().toString()
                    : null;
        }

        return authentication.getName();
    }

    // Lấy toàn bộ authorities
    public static Collection<? extends GrantedAuthority> getAuthorities() {
        Authentication authentication = getAuthentication();

        if (!isAuthenticated()) {
            return Collections.emptyList();
        }

        return authentication.getAuthorities();
    }

    // Kiểm tra có role hay không
    public static boolean hasRole(String role) {
        return getAuthorities().stream()
                .anyMatch(authority ->
                        authority.getAuthority().equals(role)
                );
    }

    // Kiểm tra có ít nhất một role (OR)
    public static boolean hasAnyRole(String... roles) {
        for (String role : roles) {
            if (hasRole(role)) {
                return true;
            }
        }

        return false;
    }

    // Kiểm tra có tất cả role (AND)
    public static boolean hasAllRoles(String... roles) {
        for (String role : roles) {
            if (!hasRole(role)) {
                return false;
            }
        }

        return true;
    }

    // Kiểm tra permission
    public static boolean hasPermission(String permission) {
        return getAuthorities().stream()
                .anyMatch(authority ->
                        authority.getAuthority().equals(permission)
                );
    }

    // Kiểm tra có ít nhất một permission (OR)
    public static boolean hasAnyPermission(String... permissions) {
        for (String permission : permissions) {
            if (hasPermission(permission)) {
                return true;
            }
        }

        return false;
    }

    // Kiểm tra Admin
    public static boolean isAdmin() {
        return hasRole(RoleConstants.ADMIN);
    }

    // Kiểm tra Staff
    public static boolean isStaff() {
        return hasRole(RoleConstants.STAFF);
    }

    // Kiểm tra Customer
    public static boolean isCustomer() {
        return hasRole(RoleConstants.CUSTOMER);
    }

    // Kiểm tra Staff hoặc Admin
    public static boolean isStaffOrAdmin() {
        return hasAnyRole(
                RoleConstants.STAFF,
                RoleConstants.ADMIN
        );
    }
}
