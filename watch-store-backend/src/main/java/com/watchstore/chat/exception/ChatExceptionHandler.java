package com.watchstore.chat.exception;

import com.watchstore.common.response.ApiResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.dao.PessimisticLockingFailureException;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Xử lý lỗi CHỈ cho các controller trong package chat.
 *
 * Định dạng phản hồi giữ nguyên ApiResponse {code, message, data}; mã lỗi chat được đặt trong
 * {@code data.errorCode}. GlobalExceptionHandler và định dạng lỗi của các module khác không đổi.
 * Các lỗi không được khai báo ở đây (validation, lỗi chung...) vẫn do GlobalExceptionHandler xử lý.
 */
@Slf4j
@Order(Ordered.HIGHEST_PRECEDENCE)
@RestControllerAdvice(basePackages = "com.watchstore.chat.controller")
public class ChatExceptionHandler {

    @ExceptionHandler(ChatException.class)
    public ResponseEntity<ApiResponse<Object>> handleChatException(ChatException e) {
        return build(e.getErrorCode(), e.getMessage(), e.getDetails());
    }

    /**
     * Deadlock/timeout khi chờ khóa dòng hoặc vi phạm ràng buộc do request đồng thời:
     * trả 409 để client thử lại thay vì lỗi 500.
     */
    @ExceptionHandler({PessimisticLockingFailureException.class, DataIntegrityViolationException.class})
    public ResponseEntity<ApiResponse<Object>> handleConcurrency(RuntimeException e) {
        log.warn("Xung đột cập nhật đồng thời trong module chat: {}", e.getClass().getSimpleName());
        return build(ChatErrorCode.CHAT_CONCURRENT_UPDATE, null, Map.of());
    }

    /**
     * Không đủ quyền theo @PreAuthorize của controller chat (ví dụ khách gọi API quản lý, staff chưa được cấp
     * CUSTOMER_SUPPORT): trả 403. Nếu để GlobalExceptionHandler xử lý, handler Exception chung trả 500.
     */
    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<ApiResponse<Object>> handleAccessDenied(AccessDeniedException e) {
        return build(ChatErrorCode.CHAT_FORBIDDEN, null, Map.of());
    }

    private ResponseEntity<ApiResponse<Object>> build(ChatErrorCode code, String message, Map<String, Object> details) {
        Map<String, Object> data = new LinkedHashMap<>(details);
        data.put("errorCode", code.name());
        return ResponseEntity.status(code.getHttpStatus())
                .body(ApiResponse.error(
                        code.getHttpStatus().value(),
                        message != null ? message : code.getDefaultMessage(),
                        data
                ));
    }
}
