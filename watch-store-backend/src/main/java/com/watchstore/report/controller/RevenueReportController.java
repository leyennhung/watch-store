package com.watchstore.report.controller;

import com.watchstore.report.dto.response.RevenueReportResponse;
import com.watchstore.report.service.RevenueReportService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.http.ResponseEntity;
import com.watchstore.common.response.ApiResponse;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/v1/admin/reports")
@RequiredArgsConstructor
public class RevenueReportController {
    private final RevenueReportService service;

    // Trả dữ liệu cho trang thống kê doanh thu.
    @GetMapping("/revenue")
    @PreAuthorize("hasRole('ADMIN')")
    public RevenueReportResponse getRevenue(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @RequestParam(required = false) Long brandId,
            @RequestParam(required = false) Long categoryId) {
        return service.getReport(from, to, brandId, categoryId);
    }
    // Trả lỗi khi ngày hoặc mã bộ lọc sai định dạng.
    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ResponseEntity<ApiResponse<Object>> invalidParameter(
            MethodArgumentTypeMismatchException exception) {
        return ResponseEntity.badRequest().body(
                ApiResponse.error(HttpStatus.BAD_REQUEST.value(),
                        "Tham số " + exception.getName() + " không hợp lệ."));
    }
}
