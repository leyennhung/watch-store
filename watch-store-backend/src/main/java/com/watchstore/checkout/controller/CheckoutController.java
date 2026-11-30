package com.watchstore.checkout.controller;

import com.watchstore.checkout.dto.request.CheckoutPreviewRequest;
import com.watchstore.checkout.dto.request.ShippingOptionsRequest;
import com.watchstore.checkout.dto.response.CheckoutPreviewResponse;
import com.watchstore.checkout.dto.response.ShippingOptionResponse;
import com.watchstore.checkout.service.CheckoutService;
import com.watchstore.security.util.SecurityUtils;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/checkout")
@RequiredArgsConstructor
@PreAuthorize("hasRole('CUSTOMER')")
public class CheckoutController {

    private final CheckoutService checkoutService;

    // Lấy danh sách dịch vụ vận chuyển và phí GHN.
    @PostMapping("/shipping-options")
    public List<ShippingOptionResponse> getShippingOptions(@Valid @RequestBody ShippingOptionsRequest request) {
        return checkoutService.getShippingOptions(currentUserId(), request);
    }

    // Kiểm tra Checkout, tính tổng tiền và tạo quoteToken.
    @PostMapping("/preview")
    public CheckoutPreviewResponse preview(@Valid @RequestBody CheckoutPreviewRequest request) {
        return checkoutService.preview(currentUserId(), request);
    }

    // Lấy ID khách hàng từ thông tin xác thực hiện tại.
    private UUID currentUserId() {
        return UUID.fromString(SecurityUtils.getCurrentUserId());
    }
}