package com.watchstore.wishlist.service;

import com.watchstore.product.entity.Product;
import com.watchstore.product.enums.ProductStatus;
import com.watchstore.product.repository.ProductRepository;
import com.watchstore.user.entity.User;
import com.watchstore.user.repository.UserRepository;
import com.watchstore.wishlist.dto.response.WishlistItemResponse;
import com.watchstore.wishlist.entity.WishlistItem;
import com.watchstore.wishlist.repository.WishlistItemRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class WishlistService {
    private final WishlistItemRepository wishlistRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    // Trả danh sách rỗng nếu khách chưa lưu sản phẩm nào.
    @Transactional(readOnly = true)
    public List<WishlistItemResponse> getItems(UUID userId) {
        return wishlistRepository.findItems(userId.toString(), null).stream().map(this::toResponse).toList();
    }

    // Lưu một lần duy nhất cho từng cặp khách hàng và sản phẩm.
    @Transactional
    public WishlistItemResponse addItem(UUID userId, Long productId) {
        User user = lockUser(userId);
        if (!wishlistRepository.existsByUser_IdAndProduct_Id(userId, productId)) {
            Product product = productRepository.findById(productId)
                    .filter(item -> item.getStatus() == ProductStatus.ACTIVE
                            || item.getStatus() == ProductStatus.OUT_OF_STOCK)
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Sản phẩm không còn hiển thị."));
            wishlistRepository.saveAndFlush(WishlistItem.builder().user(user).product(product).build());
        }
        return wishlistRepository.findItems(userId.toString(), productId).stream().findFirst()
                .map(this::toResponse)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy sản phẩm yêu thích."));
    }

    // Xóa sản phẩm khỏi danh sách của chính khách hàng.
    @Transactional
    public void removeItem(UUID userId, Long productId) {
        lockUser(userId);
        wishlistRepository.deleteByUser_IdAndProduct_Id(userId, productId);
    }

    // Tuần tự hóa các thao tác ghi cho cùng một tài khoản.
    private User lockUser(UUID userId) {
        return userRepository.findByIdForUpdate(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Phiên đăng nhập không hợp lệ."));
    }

    // Ẩn ảnh, giá và liên kết nếu sản phẩm đã ngừng hiển thị.
    private WishlistItemResponse toResponse(WishlistItemRepository.ItemRow row) {
        boolean visible = ProductStatus.ACTIVE.name().equals(row.getStatus())
                || ProductStatus.OUT_OF_STOCK.name().equals(row.getStatus());
        return WishlistItemResponse.builder().productId(row.getProductId()).name(row.getName())
                .brandName(row.getBrandName()).status(row.getStatus())
                .slug(visible ? row.getSlug() : null).imageUrl(visible ? row.getImageUrl() : null)
                .price(visible ? row.getPrice() : null).inStock(visible && row.getInStock() == 1).build();
    }
}
