package com.watchstore.product.service;

import com.watchstore.order.dto.response.OrderItemResponse;
import com.watchstore.order.dto.response.OrderListResponse;
import com.watchstore.order.entity.Order;
import com.watchstore.order.enums.OrderReturnRequestStatus;
import com.watchstore.order.enums.OrderStatus;
import com.watchstore.order.repository.OrderItemRepository;
import com.watchstore.order.repository.OrderRepository;
import com.watchstore.order.repository.OrderReturnRequestRepository;
import com.watchstore.payment.enums.PaymentStatus;
import com.watchstore.product.dto.request.CreateProductReviewRequest;
import com.watchstore.product.dto.request.ProductReviewFilterRequest;
import com.watchstore.product.dto.response.ProductReviewPageResponse;
import com.watchstore.product.dto.response.ProductReviewResponse;
import com.watchstore.product.entity.ProductReview;
import com.watchstore.product.enums.ProductStatus;
import com.watchstore.product.repository.ProductRepository;
import com.watchstore.product.repository.ProductReviewRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProductReviewService {

    private static final ZoneId ZONE = ZoneId.of("Asia/Ho_Chi_Minh");

    private final OrderRepository orders;
    private final OrderItemRepository items;
    private final OrderReturnRequestRepository returns;
    private final ProductRepository products;
    private final ProductReviewRepository reviews;

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public ProductReviewResponse create(UUID userId, UUID orderId, Long itemId,
                                        CreateProductReviewRequest request) {
        // Dùng cùng khóa Order với luồng trả hàng, tránh kiểm tra trạng thái cũ khi ghi.
        Order order = orders.findByIdAndUserIdForUpdate(orderId, userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found"));
        var item = items.findByIdAndOrder_Id(itemId, orderId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Order item not found"));

        if (!canReviewOrder(order)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Order is not eligible for a review");
        }
        if (reviews.existsByOrderItemId(itemId)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Order item has already been reviewed");
        }

        return toResponse(reviews.save(ProductReview.builder()
                .orderItemId(item.getId())
                .productId(item.getVariant().getProduct().getId())
                .userId(userId)
                .authorName(publicName(order.getUser().getFullName()))
                .rating(request.getRating())
                .comment(request.getComment().strip())
                .createdAt(LocalDateTime.now(ZONE))
                .build()));
    }

    // Lấy thông tin đánh giá của mọi dòng trong đơn bằng một truy vấn.
    public void enrichOrderItems(Order order, List<OrderItemResponse> responses) {
        if (responses.isEmpty()) return;
        applyReviewFlags(responses, canReviewOrder(order), findReviewIds(responses));
    }

    // Lấy quyền đánh giá theo trang, tránh gọi truy vấn riêng cho từng đơn.
    public void enrichOrderList(List<OrderListResponse> orders) {
        var eligibleOrders = orders.stream()
                .filter(order -> isCompletedAndPaid(order.getStatus(), order.getPaymentStatus()))
                .toList();
        if (eligibleOrders.isEmpty()) return;

        var orderIds = eligibleOrders.stream().map(OrderListResponse::getOrderId).toList();
        var blockedOrders = returns.findByOrderIdInAndStatusNot(orderIds, OrderReturnRequestStatus.REJECTED)
                .stream().map(request -> request.getOrderId()).collect(Collectors.toSet());
        var reviewIds = findReviewIds(eligibleOrders.stream().flatMap(order -> order.getItems().stream()).toList());
        eligibleOrders.forEach(order ->
                applyReviewFlags(order.getItems(), !blockedOrders.contains(order.getOrderId()), reviewIds));
    }

    private Map<Long, Long> findReviewIds(List<OrderItemResponse> responses) {
        if (responses.isEmpty()) return Map.of();
        return reviews.findByOrderItemIdIn(responses.stream().map(OrderItemResponse::getOrderItemId).toList())
                .stream().collect(Collectors.toMap(
                        ProductReviewRepository.ReviewItem::getOrderItemId,
                        ProductReviewRepository.ReviewItem::getId));
    }

    private void applyReviewFlags(List<OrderItemResponse> responses, boolean eligible, Map<Long, Long> reviewIds) {
        responses.forEach(item -> {
            Long reviewId = reviewIds.get(item.getOrderItemId());
            item.setReviewId(reviewId);
            item.setCanReview(eligible && reviewId == null);
        });
    }

    @Transactional(readOnly = true, isolation = Isolation.REPEATABLE_READ)
    public ProductReviewPageResponse getProductReviews(String slug, ProductReviewFilterRequest filter) {
        var product = products.findBySlug(slug)
                .filter(p -> p.getStatus() == ProductStatus.ACTIVE
                        || p.getStatus() == ProductStatus.OUT_OF_STOCK)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found"));
        var pageable = PageRequest.of(filter.getPage(), filter.getSize(),
                Sort.by(Sort.Direction.DESC, "createdAt", "id"));
        var page = filter.getRating() == null
                ? reviews.findByProductId(product.getId(), pageable)
                : reviews.findByProductIdAndRating(product.getId(), filter.getRating(), pageable);
        Double average = reviews.averageRatingByProductId(product.getId());

        return ProductReviewPageResponse.builder()
                .data(page.getContent().stream().map(this::toResponse).toList())
                .page(page.getNumber())
                .size(page.getSize())
                .totalElements(page.getTotalElements())
                .totalReviews(filter.getRating() == null
                        ? page.getTotalElements() : reviews.countByProductId(product.getId()))
                .averageRating(BigDecimal.valueOf(average == null ? 0.0 : average)
                        .setScale(1, RoundingMode.HALF_UP))
                .build();
    }

    private boolean canReviewOrder(Order order) {
        if (!isCompletedAndPaid(order.getStatus(), order.getPaymentStatus())) {
            return false;
        }
        return returns.findById(order.getId())
                .map(request -> request.getStatus() == OrderReturnRequestStatus.REJECTED)
                .orElse(true);
    }

    private boolean isCompletedAndPaid(OrderStatus status, PaymentStatus paymentStatus) {
        return status == OrderStatus.COMPLETED && paymentStatus == PaymentStatus.PAID;
    }

    private String publicName(String fullName) {
        if (fullName == null || fullName.isBlank() || fullName.contains("@")) return "Khách hàng";
        String[] parts = fullName.strip().split("\\s+");
        String givenName = parts[parts.length - 1];
        return givenName.matches("[\\p{L}\\p{M}-]{1,100}") ? givenName : "Khách hàng";
    }

    private ProductReviewResponse toResponse(ProductReview review) {
        return ProductReviewResponse.builder()
                .reviewId(review.getId())
                .authorName(review.getAuthorName())
                .rating(review.getRating())
                .comment(review.getComment())
                .createdAt(review.getCreatedAt())
                .build();
    }
}
