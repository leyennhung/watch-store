package com.watchstore.order.controller;

import com.watchstore.order.dto.request.CreateOrderRequest;
import com.watchstore.order.dto.request.CreateOrderReturnRequest;
import com.watchstore.order.dto.request.OrderCancelRequest;
import com.watchstore.order.dto.request.OrderFilterRequest;
import com.watchstore.order.dto.response.*;
import com.watchstore.order.service.*;
import com.watchstore.product.dto.request.CreateProductReviewRequest;
import com.watchstore.product.dto.response.ProductReviewResponse;
import com.watchstore.product.service.ProductReviewService;
import com.watchstore.security.util.SecurityUtils;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/orders")
@RequiredArgsConstructor
@PreAuthorize("hasRole('CUSTOMER')")
public class OrderController {

    private final OrderService orderService;
    private final OrderQueryService orderQueryService;
    private final OrderCancellationService orderCancellationService;
    private final OrderCompletionService orderCompletionService;
    private final OrderReturnRequestService requests;
    private final ProductReviewService productReviewService;

    @PostMapping("/{orderId}/items/{itemId}/review")
    @ResponseStatus(HttpStatus.CREATED)
    public ProductReviewResponse createReview(
            @PathVariable UUID orderId, @PathVariable Long itemId,
            @Valid @RequestBody CreateProductReviewRequest request) {
        UUID userId = UUID.fromString(SecurityUtils.getCurrentUserId());
        return productReviewService.create(userId, orderId, itemId, request);
    }

    // Tạo đơn hàng từ báo giá Checkout.
    @PostMapping
    public CreateOrderResponse createOrder(
            @RequestHeader("Idempotency-Key") String idempotencyKey,
            @Valid @RequestBody CreateOrderRequest request,
            HttpServletRequest httpRequest) {

        UUID userId = UUID.fromString(SecurityUtils.getCurrentUserId());
        String ipAddress = httpRequest.getRemoteAddr();

        return orderService.createOrder(userId, idempotencyKey, request, ipAddress);
    }

    // Lấy danh sách đơn hàng của khách hàng.
    @GetMapping
    public PageResponse<OrderListResponse> getOrders(@Valid @ModelAttribute OrderFilterRequest filter) {
        UUID userId = UUID.fromString(SecurityUtils.getCurrentUserId());
        return orderQueryService.getOrders(userId, filter);
    }

    // Lấy chi tiết đơn hàng của khách hàng.
    @GetMapping("/{orderId}")
    public OrderDetailResponse getOrderDetail(@PathVariable UUID orderId) {
        UUID userId = UUID.fromString(SecurityUtils.getCurrentUserId());
        return orderQueryService.getOrderDetail(userId, orderId);
    }

    // Customer hủy đơn hàng của mình trước khi được xác nhận.
    @PostMapping("/{orderId}/cancel")
    @PreAuthorize("hasRole('CUSTOMER')")
    public OrderActionResponse cancelOrder(
            @PathVariable UUID orderId,
            @Valid @RequestBody OrderCancelRequest request) {
        return orderCancellationService.cancelCustomerOrder(orderId, request);
    }

    @PostMapping("/{orderId}/complete")
    public OrderActionResponse complete(@PathVariable UUID orderId) {
        return orderCompletionService.completeCustomer(orderId);
    }

    @GetMapping("/{orderId}/return-request")
    public OrderReturnRequestResponse get(@PathVariable UUID orderId) {
        return requests.getCustomer(orderId);
    }

    @PostMapping("/{orderId}/return-request")
    public OrderReturnRequestResponse create(
            @PathVariable UUID orderId,
            @Valid @RequestBody CreateOrderReturnRequest input
    ) {
        return requests.create(orderId, input);
    }
}
