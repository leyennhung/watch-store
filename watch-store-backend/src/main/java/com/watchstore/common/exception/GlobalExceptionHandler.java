package com.watchstore.common.exception;

import com.watchstore.common.response.ApiResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@Slf4j
@RestControllerAdvice
public class GlobalExceptionHandler {

    // 1. Xử lý các lỗi nghiệp vụ chủ động throw (AppException)
    @ExceptionHandler(AppException.class)
    public ResponseEntity<ApiResponse<Object>> handleAppException(AppException e) {
        ErrorCode errorCode = e.getErrorCode();
        HttpStatus status = errorCode.getHttpStatus();

        ApiResponse<Object> response = ApiResponse.error(
                status.value(),
                e.getMessage() != null ? e.getMessage() : errorCode.getMessage()
        );

        return ResponseEntity.status(status).body(response);
    }

    // 2. Xử lý lỗi Validate Request DTO (@Valid)
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiResponse<Object>> handleValidationException(MethodArgumentNotValidException e) {
        Map<String, String> errors = new HashMap<>();
        for (FieldError error : e.getBindingResult().getFieldErrors()) {
            errors.put(error.getField(), error.getDefaultMessage());
        }

        String firstErrorMessage = errors.values().stream().findFirst().orElse("Dữ liệu đầu vào không hợp lệ");

        // Trả về code 400, message lỗi đầu tiên, và data chứa danh sách chi tiết các trường bị lỗi
        ApiResponse<Object> response = ApiResponse.error(
                HttpStatus.BAD_REQUEST.value(),
                firstErrorMessage,
                errors
        );

        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
    }

    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<ApiResponse<Object>> handleResponseStatusException(
            ResponseStatusException e
    ) {
        // Giữ nguyên HTTP status gốc: 400, 403, 404...
        int status = e.getStatusCode().value();

        // Lấy thông báo lỗi nghiệp vụ
        String message = e.getReason() != null
                ? e.getReason()
                : "Yêu cầu không hợp lệ.";

        // Lỗi dự kiến không cần ghi stack trace ở mức ERROR
        log.warn("HTTP {}: {}", status, message);

        ApiResponse<Object> response = ApiResponse.error(
                status,
                message
        );

        return ResponseEntity
                .status(e.getStatusCode())
                .body(response);
    }

    // 3. Xử lý tất cả các ngoại lệ hệ thống chưa được phân loại (500 Internal Server Error)
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiResponse<Object>> handleGenericException(Exception e) {
        log.error("Unhandled Exception: ", e);

        ApiResponse<Object> response = ApiResponse.error(
                HttpStatus.INTERNAL_SERVER_ERROR.value(),
                "Hệ thống gặp sự cố. Vui lòng thử lại sau."
        );

        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
    }
}