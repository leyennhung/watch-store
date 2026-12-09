package com.watchstore.order.specification;

import com.watchstore.order.dto.request.AdminOrderFilterRequest;
import com.watchstore.order.entity.Order;
import com.watchstore.order.entity.OrderReturnRequest;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

public final class AdminOrderSpecification {

    private AdminOrderSpecification() {
    }

    public static Specification<Order> filter(AdminOrderFilterRequest filter) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            // Tìm kiếm theo mã đơn và thông tin người nhận.
            if (filter.getQ() != null && !filter.getQ().isBlank()) {
                String keyword = "%" + escapeLike(
                        filter.getQ().trim().toLowerCase(Locale.ROOT)) + "%";

                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("orderCode")), keyword, '\\'),
                        cb.like(cb.lower(root.get("recipientName")), keyword, '\\'),
                        cb.like(cb.lower(root.get("recipientPhone")), keyword, '\\'),
                        cb.like(cb.lower(root.get("recipientEmail")), keyword, '\\')
                ));
            }

            // Lọc theo một hoặc nhiều trạng thái đơn hàng.
            if (filter.getStatus() != null && !filter.getStatus().isEmpty()) {
                predicates.add(root.get("status").in(filter.getStatus()));
            }

            if (filter.getReturnRequestStatus() != null) {
                var returnRequest = query.subquery(Integer.class);
                var row = returnRequest.from(OrderReturnRequest.class);
                returnRequest.select(cb.literal(1)).where(
                        cb.equal(row.get("orderId"), root.get("id")),
                        cb.equal(row.get("status"), filter.getReturnRequestStatus()));
                predicates.add(cb.exists(returnRequest));
            }

            // Lọc phương thức thanh toán.
            if (filter.getPaymentMethod() != null) {
                predicates.add(cb.equal(
                        root.get("paymentMethod"), filter.getPaymentMethod()));
            }

            // Lọc trạng thái thanh toán.
            if (filter.getPaymentStatus() != null) {
                predicates.add(cb.equal(
                        root.get("paymentStatus"), filter.getPaymentStatus()));
            }

            // Lọc theo tài khoản khách hàng.
            if (filter.getUserId() != null) {
                predicates.add(cb.equal(
                        root.get("user").get("id"), filter.getUserId()));
            }

            // Lọc từ đầu ngày bắt đầu.
            if (filter.getFromDate() != null) {
                predicates.add(cb.greaterThanOrEqualTo(
                        root.get("createdAt"), filter.getFromDate().atStartOfDay()));
            }

            // Lọc đến hết ngày kết thúc.
            if (filter.getToDate() != null) {
                predicates.add(cb.lessThan(
                        root.get("createdAt"), filter.getToDate().plusDays(1).atStartOfDay()));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }

    // Xử lý ký tự đặc biệt trong biểu thức LIKE.
    private static String escapeLike(String value) {
        return value.replace("\\", "\\\\")
                .replace("%", "\\%")
                .replace("_", "\\_");
    }
}
