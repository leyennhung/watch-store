package com.watchstore.chat.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

/**
 * Thông tin khách hàng tối thiểu phục vụ hỗ trợ.
 * Danh sách đơn hàng chỉ có khi người xem có ORDER_READ/ORDER_MANAGE hoặc là ADMIN.
 */
@Getter
@Builder
@JsonInclude(JsonInclude.Include.NON_NULL)
public class CustomerContextResponse {
    private UUID id;
    private String fullName;
    private String email;
    private String phone;
    private String avatarUrl;
    private LocalDateTime memberSince;
    private boolean ordersVisible;
    private Long orderCount;
    private List<OrderSummary> recentOrders;

    @Getter
    @Builder
    public static class OrderSummary {
        private UUID id;
        private String orderCode;
        private String status;
        private BigDecimal totalAmount;
        private LocalDateTime createdAt;
    }
}
