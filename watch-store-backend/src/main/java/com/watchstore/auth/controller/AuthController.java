package com.watchstore.auth.controller;

import com.watchstore.auth.dto.request.*;
import com.watchstore.auth.dto.response.LoginResponse;
import com.watchstore.auth.dto.response.RegisterResponse;
import com.watchstore.auth.dto.response.VerifyOtpResponse;
import com.watchstore.auth.service.AuthService;
import com.watchstore.user.entity.User;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/register")
    public ResponseEntity<RegisterResponse> register(@Valid @RequestBody RegisterRequest request) {
        RegisterResponse response = authService.register(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(
            @Valid @RequestBody LoginRequest request,
            HttpServletRequest httpRequest
    ) {
        String userAgent = httpRequest.getHeader("User-Agent");
        String clientIp = httpRequest.getRemoteAddr();

        LoginResponse response = authService.login(request, userAgent, clientIp);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/refresh")
    public ResponseEntity<LoginResponse> refresh(@Valid @RequestBody RefreshRequest request) {
        LoginResponse response = authService.refresh(request);
        return ResponseEntity.ok(response);
    }

    // Cho phép kích hoạt qua Link Email (GET) hoặc truyền JSON (POST)
    @GetMapping("/verify-email")
    public ResponseEntity<String> verifyEmailGet(@RequestParam("token") String token) {
        String result = authService.verifyEmail(token);
        return ResponseEntity.ok(result);
    }

    @PostMapping("/verify-email")
    public ResponseEntity<String> verifyEmail(@Valid @RequestBody VerifyEmailRequest request) {
        String result = authService.verifyEmail(request.getToken());
        return ResponseEntity.ok(result);
    }

    @PostMapping("/logout")
    public ResponseEntity<Map<String, String>> logout(@Valid @RequestBody LogoutRequest request) {
        authService.logout(request);
        return ResponseEntity.ok(Map.of("message", "Đăng xuất thành công. Phiên làm việc đã bị thu hồi."));
    }

    @PostMapping("/logout-all")
    public ResponseEntity<Map<String, String>> logoutAll(@AuthenticationPrincipal User currentUser) {
        authService.logoutAll(currentUser);
        return ResponseEntity.ok(Map.of("message", "Đã hủy toàn bộ phiên đăng nhập trên tất cả thiết bị thành công."));
    }

    // Gửi yêu cầu nhận mã OTP qua Email
    @PostMapping("/forgot-password/send-otp")
    public ResponseEntity<Map<String, String>> sendPasswordResetOtp(@Valid @RequestBody ForgotPasswordRequest request) {
        authService.sendPasswordResetOtp(request);
        return ResponseEntity.ok(Map.of("message", "Nếu email tồn tại, mã xác thực OTP (6 chữ số) đã được gửi đến email của bạn."));
    }

    // Kiểm tra mã OTP gửi lên
    @PostMapping("/forgot-password/verify-otp")
    public ResponseEntity<VerifyOtpResponse> verifyPasswordResetOtp(@Valid @RequestBody VerifyOtpRequest request) {
        VerifyOtpResponse response = authService.verifyPasswordResetOtp(request);
        return ResponseEntity.ok(response);
    }

    // Đặt lại mật khẩu mới
    @PostMapping("/forgot-password/reset")
    public ResponseEntity<Map<String, String>> resetPasswordWithToken(@Valid @RequestBody ResetPasswordWithTokenRequest request) {
        authService.resetPasswordWithToken(request);
        return ResponseEntity.ok(Map.of("message", "Đặt lại mật khẩu thành công. Tất cả phiên đăng nhập cũ đã được vô hiệu hóa. Vui lòng đăng nhập lại."));
    }

}