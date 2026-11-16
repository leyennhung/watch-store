package com.watchstore.role.service;

import com.watchstore.auth.service.SecurityAuditService;
import com.watchstore.common.exception.AppException;
import com.watchstore.common.exception.ErrorCode;
import com.watchstore.role.entity.Permission;
import com.watchstore.role.repository.PermissionRepository;
import com.watchstore.role.repository.RoleRepository;
import com.watchstore.user.entity.User;
import com.watchstore.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class RoleService {
    private final SecurityAuditService securityAuditService;
    private final UserRepository userRepository;
    private final PermissionRepository permissionRepository;
    @Transactional
    public void updateUserPermissions(UUID userId, Set<Long> permissionIds) {

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND));

        Set<Permission> permissions =
                new HashSet<>(permissionRepository.findAllById(permissionIds));

        if (permissions.size() != permissionIds.size()) {
            throw new AppException(ErrorCode.PERMISSION_NOT_FOUND);
        }

        // Cập nhật quyền trực tiếp cho User
        user.setPermissions(permissions);

        userRepository.save(user);

        // Thu hồi session/token cũ để quyền mới có hiệu lực
        securityAuditService.revokeAllSessions(List.of(user));
    }
}
