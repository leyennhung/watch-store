package com.watchstore.common.exception;

import lombok.Getter;
import org.springframework.http.HttpStatus;

@Getter
public enum ErrorCode {

    // Common Lỗi Dữ Liệu
    INVALID_INPUT("COMMON_400", "Dữ liệu đầu vào không hợp lệ", HttpStatus.BAD_REQUEST),
    RESOURCE_NOT_FOUND("COMMON_404", "Không tìm thấy dữ liệu yêu cầu", HttpStatus.NOT_FOUND),
    RESOURCE_CONFLICT("COMMON_409", "Xung đột dữ liệu hoặc thao tác đồng thời", HttpStatus.CONFLICT),
    INTERNAL_SERVER_ERROR("COMMON_500", "Lỗi hệ thống nội bộ", HttpStatus.INTERNAL_SERVER_ERROR),
    TOO_MANY_REQUESTS("COMMON_429", "Thao tác quá nhanh, vui lòng thử lại sau", HttpStatus.TOO_MANY_REQUESTS),

    // Authentication & Security
    UNAUTHORIZED("AUTH_401", "Yêu cầu xác thực tài khoản", HttpStatus.UNAUTHORIZED),
    INVALID_CREDENTIALS("AUTH_001", "Email hoặc mật khẩu không chính xác", HttpStatus.UNAUTHORIZED),
    // TOKEN
    INVALID_TOKEN("TOKEN_001", "Token không hợp lệ hoặc đã bị thay đổi", HttpStatus.UNAUTHORIZED),
    EXPIRED_TOKEN("TOKEN_002", "Token đã hết hạn sử dụng", HttpStatus.UNAUTHORIZED),
    TOKEN_REPLAY_DETECTED("TOKEN_003", "Phát hiện hành vi sử dụng lại token cũ. Phiên đăng nhập bị thu hồi", HttpStatus.UNAUTHORIZED),

    // Phân quyền & Trạng thái tài khoản
    FORBIDDEN("AUTH_403", "Bạn không có quyền thực hiện thao tác này", HttpStatus.FORBIDDEN),
    ACCOUNT_LOCKED("AUTH_003", "Tài khoản đã bị khóa", HttpStatus.LOCKED),
    ACCOUNT_NOT_ACTIVE("AUTH_004", "Tài khoản chưa được kích hoạt hoặc bị đình chỉ", HttpStatus.FORBIDDEN),
    EMAIL_ALREADY_EXISTS("AUTH_002", "Email đã được sử dụng trong hệ thống", HttpStatus.CONFLICT),


    // User
    USER_NOT_FOUND("USER_001", "Không tìm thấy người dùng", HttpStatus.NOT_FOUND),
    PERMISSION_NOT_FOUND("PERMISSION", "Không tìm thấy quyền truy cập", HttpStatus.NOT_FOUND),

    // IMAGE
    INVALID_REQUEST("IMAGE", "File chưa tồn tại", HttpStatus.BAD_REQUEST),
    FILE_INVALID("FILE", "Invalid file type", HttpStatus.BAD_REQUEST),
    FILE_TOO_LARGE("FILE", "File is too large", HttpStatus.BAD_REQUEST);
    private final String code;
    private final String message;
    private final HttpStatus httpStatus;

    ErrorCode(String code, String message, HttpStatus httpStatus) {
        this.code = code;
        this.message = message;
        this.httpStatus = httpStatus;
    }
}
