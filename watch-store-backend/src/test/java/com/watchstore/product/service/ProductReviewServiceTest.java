package com.watchstore.product.service;

import com.watchstore.order.entity.Order;
import com.watchstore.order.dto.response.OrderItemResponse;
import com.watchstore.order.dto.response.OrderListResponse;
import com.watchstore.order.entity.OrderItem;
import com.watchstore.order.entity.OrderReturnRequest;
import com.watchstore.order.enums.OrderReturnRequestStatus;
import com.watchstore.order.enums.OrderStatus;
import com.watchstore.order.repository.OrderItemRepository;
import com.watchstore.order.repository.OrderRepository;
import com.watchstore.order.repository.OrderReturnRequestRepository;
import com.watchstore.payment.enums.PaymentStatus;
import com.watchstore.product.dto.request.CreateProductReviewRequest;
import com.watchstore.product.dto.request.ProductReviewFilterRequest;
import com.watchstore.product.entity.Product;
import com.watchstore.product.entity.ProductReview;
import com.watchstore.product.entity.ProductVariant;
import com.watchstore.product.enums.ProductStatus;
import com.watchstore.product.repository.ProductRepository;
import com.watchstore.product.repository.ProductReviewRepository;
import com.watchstore.user.entity.User;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.web.server.ResponseStatusException;

import java.util.Optional;
import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ProductReviewServiceTest {

    private final UUID userId = UUID.randomUUID();
    private final UUID orderId = UUID.randomUUID();
    private final Long itemId = 10L;

    @Mock private OrderRepository orders;
    @Mock private OrderItemRepository items;
    @Mock private OrderReturnRequestRepository returns;
    @Mock private ProductRepository products;
    @Mock private ProductReviewRepository reviews;
    @InjectMocks private ProductReviewService service;

    private CreateProductReviewRequest input;

    @BeforeEach
    void setUp() {
        input = new CreateProductReviewRequest();
        input.setRating(5);
        input.setComment("  Đồng hồ đúng mô tả  ");
    }

    @Test
    void createsReviewForPurchasedProductInCompletedOrder() {
        mockOrder(OrderStatus.COMPLETED);
        when(returns.findById(orderId)).thenReturn(Optional.empty());
        when(reviews.save(any(ProductReview.class))).thenAnswer(call -> {
            ProductReview saved = call.getArgument(0);
            assertThat(saved.getProductId()).isEqualTo(21L);
            assertThat(saved.getUserId()).isEqualTo(userId);
            assertThat(saved.getOrderItemId()).isEqualTo(itemId);
            return saved;
        });

        var result = service.create(userId, orderId, itemId, input);

        assertThat(result.getRating()).isEqualTo(5);
        assertThat(result.getComment()).isEqualTo("Đồng hồ đúng mô tả");
        assertThat(result.getAuthorName()).isEqualTo("An");
    }

    @Test
    void rejectsOrderOwnedByAnotherCustomer() {
        when(orders.findByIdAndUserIdForUpdate(orderId, userId)).thenReturn(Optional.empty());

        assertRejected(HttpStatus.NOT_FOUND);
        verifyNoInteractions(items);
    }

    @Test
    void rejectsOrderThatHasOnlyBeenDelivered() {
        mockOrder(OrderStatus.DELIVERED);

        assertRejected(HttpStatus.CONFLICT);
    }

    @Test
    void rejectsCompletedOrderWithApprovedReturn() {
        mockOrder(OrderStatus.COMPLETED);
        when(returns.findById(orderId)).thenReturn(Optional.of(OrderReturnRequest.builder()
                .status(OrderReturnRequestStatus.APPROVED)
                .build()));

        assertRejected(HttpStatus.CONFLICT);
    }

    @Test
    void rejectsSecondReviewForSameOrderItem() {
        mockOrder(OrderStatus.COMPLETED);
        when(returns.findById(orderId)).thenReturn(Optional.empty());
        when(reviews.existsByOrderItemId(itemId)).thenReturn(true);

        assertRejected(HttpStatus.CONFLICT);
    }

    @Test
    void filtersReviewsWithoutChangingTheProductSummary() {
        var product = Product.builder().id(21L).status(ProductStatus.ACTIVE).build();
        var fiveStarReview = ProductReview.builder().id(8L).rating(5).build();
        when(products.findBySlug("watch")).thenReturn(Optional.of(product));
        when(reviews.findByProductIdAndRating(eq(21L), eq(5), any(Pageable.class)))
                .thenReturn(new PageImpl<>(List.of(fiveStarReview)));
        when(reviews.averageRatingByProductId(21L)).thenReturn(4.2);
        when(reviews.countByProductId(21L)).thenReturn(8L);
        var filter = new ProductReviewFilterRequest();
        filter.setRating(5);

        var result = service.getProductReviews("watch", filter);

        assertThat(result.getTotalElements()).isEqualTo(1);
        assertThat(result.getTotalReviews()).isEqualTo(8);
        assertThat(result.getAverageRating()).isEqualByComparingTo("4.2");
        assertThat(result.getData()).extracting(response -> response.getRating()).containsExactly(5);
    }

    @Test
    void orderListOnlyOffersReviewForEligibleUnreviewedItems() {
        UUID returningId = UUID.randomUUID();
        var pendingItem = OrderItemResponse.builder().orderItemId(1L).build();
        var reviewedItem = OrderItemResponse.builder().orderItemId(2L).build();
        var blockedItem = OrderItemResponse.builder().orderItemId(3L).build();
        var deliveredItem = OrderItemResponse.builder().orderItemId(4L).build();
        var completed = OrderListResponse.builder().orderId(orderId)
                .status(OrderStatus.COMPLETED).paymentStatus(PaymentStatus.PAID)
                .items(List.of(pendingItem, reviewedItem)).build();
        var returning = OrderListResponse.builder().orderId(returningId)
                .status(OrderStatus.COMPLETED).paymentStatus(PaymentStatus.PAID)
                .items(List.of(blockedItem)).build();
        var delivered = OrderListResponse.builder().orderId(UUID.randomUUID())
                .status(OrderStatus.DELIVERED).paymentStatus(PaymentStatus.PAID)
                .items(List.of(deliveredItem)).build();
        when(returns.findByOrderIdInAndStatusNot(List.of(orderId, returningId), OrderReturnRequestStatus.REJECTED))
                .thenReturn(List.of(OrderReturnRequest.builder().orderId(returningId).build()));
        var review = mock(ProductReviewRepository.ReviewItem.class);
        when(review.getOrderItemId()).thenReturn(2L);
        when(review.getId()).thenReturn(21L);
        when(reviews.findByOrderItemIdIn(List.of(1L, 2L, 3L))).thenReturn(List.of(review));

        service.enrichOrderList(List.of(completed, returning, delivered));

        assertThat(pendingItem.isCanReview()).isTrue();
        assertThat(reviewedItem.isCanReview()).isFalse();
        assertThat(reviewedItem.getReviewId()).isEqualTo(21L);
        assertThat(blockedItem.isCanReview()).isFalse();
        assertThat(deliveredItem.isCanReview()).isFalse();
    }

    private void mockOrder(OrderStatus status) {
        var user = User.builder().id(userId).fullName("Nguyễn Văn An").build();
        var order = Order.builder().id(orderId).user(user).status(status)
                .paymentStatus(PaymentStatus.PAID).build();
        var variant = ProductVariant.builder().product(Product.builder().id(21L).build()).build();
        var item = OrderItem.builder().id(itemId).variant(variant).build();
        when(orders.findByIdAndUserIdForUpdate(orderId, userId)).thenReturn(Optional.of(order));
        when(items.findByIdAndOrder_Id(itemId, orderId)).thenReturn(Optional.of(item));
    }

    private void assertRejected(HttpStatus expected) {
        var error = assertThrows(ResponseStatusException.class,
                () -> service.create(userId, orderId, itemId, input));
        assertThat(error.getStatusCode()).isEqualTo(expected);
        verify(reviews, never()).save(any());
    }
}
