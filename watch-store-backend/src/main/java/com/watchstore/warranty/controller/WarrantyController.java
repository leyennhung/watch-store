package com.watchstore.warranty.controller;
import com.watchstore.common.response.ApiResponse;
import com.watchstore.warranty.dto.response.WarrantyLookupResponse;
import com.watchstore.warranty.service.*;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/warranties")
@RequiredArgsConstructor
public class WarrantyController {
    private final WarrantyLookupService service;
    private final WarrantyRateLimitService rateLimit;

    @GetMapping("/lookup")
    public ResponseEntity<ApiResponse<WarrantyLookupResponse>> lookup(@RequestParam String serialNumber, HttpServletRequest request) {
        rateLimit.check(request.getRemoteAddr());
        return ResponseEntity.ok().cacheControl(CacheControl.noStore())
                .body(ApiResponse.success(200, "Warranty lookup completed", service.lookup(serialNumber)));
    }
}
