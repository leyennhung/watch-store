package com.watchstore.common.config;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.watchstore.common.response.ApiResponse;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.core.MethodParameter;
import org.springframework.http.MediaType;
import org.springframework.http.converter.HttpMessageConverter;
import org.springframework.http.server.ServerHttpRequest;
import org.springframework.http.server.ServerHttpResponse;
import org.springframework.http.server.ServletServerHttpResponse;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.servlet.mvc.method.annotation.ResponseBodyAdvice;
import com.watchstore.payment.dto.response.VnpayIpnResponse;
@RestControllerAdvice
@RequiredArgsConstructor
public class ResponseBodyAdviceConfig implements ResponseBodyAdvice<Object> {

    private final ObjectMapper objectMapper;

    @Override
    public boolean supports(MethodParameter returnType, Class<? extends HttpMessageConverter<?>> converterType) {
        // Áp dụng cho tất cả Controller ngoại trừ tài liệu Swagger / OpenAPI UI
        String packageName = returnType.getContainingClass().getPackageName();
        return !packageName.contains("org.springdoc") && !packageName.contains("swagger");
    }

    @Override
    public Object beforeBodyWrite(
            Object body,
            MethodParameter returnType,
            MediaType selectedContentType,
            Class<? extends HttpMessageConverter<?>> selectedConverterType,
            ServerHttpRequest request,
            ServerHttpResponse response
    ) {
        // 1. Nếu Body đã là ApiResponse (VD: do GlobalExceptionHandler trả về) thì giữ nguyên
        if (body instanceof ApiResponse || body instanceof VnpayIpnResponse) {
            return body;
        }

        // 2. Lấy mã HTTP Status hiện tại của Servlet Response (200, 201,...)
        int status = 200;
        if (response instanceof ServletServerHttpResponse servletResponse) {
            HttpServletResponse httpServletResponse = servletResponse.getServletResponse();
            status = httpServletResponse.getStatus();
        }

        // 3. Xử lý trường hợp Controller trả về kiểu String nguyên bản (Tránh lỗi StringHttpMessageConverter)
        if (body instanceof String stringBody) {
            try {
                ApiResponse<String> apiResponse = ApiResponse.success(status, "Success", stringBody);
                return objectMapper.writeValueAsString(apiResponse);
            } catch (JsonProcessingException e) {
                return body;
            }
        }

        // 4. Bọc toàn bộ DTO / Collection / Object trả về vào ApiResponse chuẩn
        return ApiResponse.builder()
                .code(status)
                .message("Success")
                .data(body)
                .build();
    }
}
