package com.watchstore.auth.dto.response;

import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class VerifyOtpResponse {

    private String resetToken; // Token tạm thời truyền sang màn hình nhập mật khẩu mới
    private String message;
}
