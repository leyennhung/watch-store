package com.watchstore.user.dto.request;

import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UpdateUserProfileRequest {

    @Size(max = 100, message = "Họ tên không được vượt quá 100 ký tự")
    @Pattern(regexp = "(?s).*\\S.*", message = "Họ tên không được để trống")
    private String fullName;

    @Size(max = 20, message = "Số điện thoại không được vượt quá 20 ký tự")
    @Pattern(regexp = "\\s*(?:\\+?[0-9]{8,15})?\\s*", message = "Số điện thoại không hợp lệ")
    private String phone;
}
