package com.watchstore.security.dto;

import com.watchstore.role.entity.Permission;
import com.watchstore.role.entity.Role;
import com.watchstore.user.entity.User;
import com.watchstore.user.entity.UserStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.io.Serializable;
import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;
// thông tin cần thiết của User
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CachedUser implements Serializable {

    private UUID id;
    private String email;
    private String fullName;
    private String phone;
    private UserStatus status;
    private boolean emailVerified;
    private long authVersion;
    private LocalDateTime createdAt;
    private Set<String> roles;
    private Set<String> permissions;

    public static CachedUser fromUser(User user) {
        if (user == null) return null;

        Set<String> roleNames = user.getRoles() != null
                ? user.getRoles().stream().map(Role::getName).collect(Collectors.toSet())
                : Set.of();
        Set<String> permissionNames = user.getPermissions() != null
                ? user.getPermissions().stream().map(Permission::getName).collect(Collectors.toSet())
                : Set.of();

        return CachedUser.builder()
                .id(user.getId())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .phone(user.getPhone())
                .status(user.getStatus())
                .emailVerified(user.isEmailVerified())
                .authVersion(user.getAuthVersion())
                .createdAt(user.getCreatedAt())
                .roles(roleNames)
                .permissions(permissionNames)
                .build();
    }

    public User toUser() {
        Set<Role> roleEntities = this.roles != null
                ? this.roles.stream().map(r -> Role.builder().name(r).build()).collect(Collectors.toSet())
                : new HashSet<>();
        Set<Permission> permissionEntities = this.permissions != null
                ? this.permissions.stream().map(p -> Permission.builder().name(p).build()).collect(Collectors.toSet())
                : new HashSet<>();

        return User.builder()
                .id(this.id)
                .email(this.email)
                .fullName(this.fullName)
                .phone(this.phone)
                .status(this.status)
                .emailVerified(this.emailVerified)
                .authVersion(this.authVersion)
                .createdAt(this.createdAt)
                .roles(roleEntities)
                .permissions(permissionEntities)
                .build();
    }
}
