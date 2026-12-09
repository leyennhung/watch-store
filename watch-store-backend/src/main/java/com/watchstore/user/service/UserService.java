package com.watchstore.user.service;

import com.watchstore.auth.service.SecurityAuditService;
import com.watchstore.role.entity.Role;
import com.watchstore.user.dto.request.ChangeUserPasswordRequest;
import com.watchstore.user.dto.request.UpdateUserProfileRequest;
import com.watchstore.user.dto.response.UserProfileResponse;
import com.watchstore.user.entity.User;
import com.watchstore.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final SecurityAuditService securityAuditService;

    // Đọc hồ sơ mới nhất từ cơ sở dữ liệu.
    @Transactional(readOnly = true)
    public UserProfileResponse getProfile(UUID userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy tài khoản"));
        return toProfile(user);
    }

    // Chỉ cập nhật các trường có giá trị trong yêu cầu.
    @Transactional
    public UserProfileResponse updateProfile(UUID userId, UpdateUserProfileRequest request) {
        User user = findForUpdate(userId);
        if (request.getFullName() != null) {
            user.setFullName(request.getFullName().strip());
        }
        if (request.getPhone() != null) {
            String phone = request.getPhone().strip();
            user.setPhone(phone.isEmpty() ? null : phone);
        }
        return toProfile(user);
    }

    // Lưu URL ảnh đại diện đã tải lên.
    @Transactional
    public void updateAvatar(UUID userId, String avatarUrl) {
        findForUpdate(userId).setAvatarUrl(avatarUrl);
    }

    // Kiểm tra mật khẩu hiện tại và thu hồi các phiên sau khi đổi.
    @Transactional
    public void changePassword(UUID userId, ChangeUserPasswordRequest request) {
        String newPassword = request.getNewPassword();
        if (newPassword.getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Mật khẩu mới không được vượt quá 72 byte");
        }

        User user = findForUpdate(userId);
        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPasswordHash())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Mật khẩu hiện tại không đúng");
        }
        if (passwordEncoder.matches(newPassword, user.getPasswordHash())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Mật khẩu mới phải khác mật khẩu hiện tại");
        }

        user.setPasswordHash(passwordEncoder.encode(newPassword));
        user.setPasswordChangedAt(LocalDateTime.now());
        securityAuditService.revokeAllSessions(user, "Thu hồi toàn bộ phiên do đổi mật khẩu");
    }

    private User findForUpdate(UUID userId) {
        return userRepository.findByIdForUpdate(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy tài khoản"));
    }

    private UserProfileResponse toProfile(User user) {
        return UserProfileResponse.builder()
                .id(user.getId())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .phone(user.getPhone())
                .avatarUrl(user.getAvatarUrl())
                .status(user.getStatus().name())
                .emailVerified(user.isEmailVerified())
                .roles(user.getRoles().stream().map(Role::getName).collect(Collectors.toSet()))
                .createdAt(user.getCreatedAt())
                .build();
    }

    // Khi Tạo mới User
    public User registerUser(User user) {
        LocalDateTime now = LocalDateTime.now();
        user.setCreatedAt(now);
        user.setUpdatedAt(now);
        return userRepository.save(user);
    }

    // Khi Cập nhật thông tin User
    public User updateUser(User user) {
        user.setUpdatedAt(LocalDateTime.now());
        return userRepository.save(user);
    }
}
