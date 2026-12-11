package com.watchstore.auth.controller;

import com.watchstore.auth.dto.request.*;
import com.watchstore.auth.dto.response.LoginResponse;
import com.watchstore.auth.dto.response.RegisterResponse;
import com.watchstore.auth.dto.response.VerifyOtpResponse;
import com.watchstore.auth.service.AuthService;
import com.watchstore.auth.service.GoogleIdentityVerifier;
import com.watchstore.auth.service.FacebookIdentityVerifier;
import com.watchstore.common.exception.AppException;
import com.watchstore.common.exception.ErrorCode;
import com.watchstore.user.entity.User;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final GoogleIdentityVerifier googleIdentityVerifier;
    private final FacebookIdentityVerifier facebookIdentityVerifier;

    @PostMapping("/facebook")
    public ResponseEntity<LoginResponse> facebookLogin(@Valid @RequestBody FacebookLoginRequest request,
                                                       HttpServletRequest httpRequest) {
        var identity = facebookIdentityVerifier.verify(request.getCode());
        return ResponseEntity.ok(authService.loginWithFacebook(
                identity, httpRequest.getHeader("User-Agent"), httpRequest.getRemoteAddr()));
    }

    @PostMapping("/facebook/link")
    @PreAuthorize("hasAuthority('ROLE_CUSTOMER')")
    public ResponseEntity<Void> linkFacebook(@Valid @RequestBody FacebookLoginRequest request,
                                             @AuthenticationPrincipal User user) {
        authService.linkFacebook(user.getId(), facebookIdentityVerifier.verify(request.getCode()));
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/google")
    public ResponseEntity<LoginResponse> googleLogin(@Valid @RequestBody GoogleLoginRequest request,
                                                     HttpServletRequest httpRequest) {
        var identity = googleIdentityVerifier.verify(request.getIdToken(), request.getNonce());
        try {
            return ResponseEntity.ok(authService.loginWithGoogle(
                    identity, httpRequest.getHeader("User-Agent"), httpRequest.getRemoteAddr()));
        } catch (DataIntegrityViolationException conflict) {
            throw new AppException(ErrorCode.EMAIL_ALREADY_EXISTS,
                    "Tài khoản vừa thay đổi. Vui lòng thử đăng nhập lại.");
        }
    }

    @PostMapping("/google/link")
    @PreAuthorize("hasAuthority('ROLE_CUSTOMER')")
    public ResponseEntity<Void> linkGoogle(@Valid @RequestBody GoogleLoginRequest request,
                                           @AuthenticationPrincipal User user) {
        var identity = googleIdentityVerifier.verify(request.getIdToken(), request.getNonce());
        authService.linkGoogle(user.getId(), identity);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/register")
    public ResponseEntity<RegisterResponse> register(@Valid @RequestBody RegisterRequest request) {
        RegisterResponse response = authService.register(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PostMapping("/resend-verification")
    public ResponseEntity<Map<String, String>> resendVerification(@Valid @RequestBody ResendVerificationRequest request) {
        authService.resendVerification(request.getEmail());
        return ResponseEntity.accepted().body(Map.of("message",
                "Nếu tài khoản đang chờ xác minh, vui lòng kiểm tra email. Nếu vừa yêu cầu gửi, hãy đợi một phút trước khi thử lại."));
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
        // Chỉ truyền ID: principal là bản sao dựng từ Redis cache, không phải entity JPA
        authService.logoutAll(currentUser.getId());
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
