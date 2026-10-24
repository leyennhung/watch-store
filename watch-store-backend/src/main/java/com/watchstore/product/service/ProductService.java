package com.watchstore.product.service;

import com.watchstore.product.dto.response.ProductHomeResponse;
import com.watchstore.product.entity.Product;
import com.watchstore.product.entity.ProductImage;
import com.watchstore.product.entity.ProductVariant;
import com.watchstore.product.enums.Gender;
import com.watchstore.product.enums.ImageType;
import com.watchstore.product.enums.ProductStatus;
import com.watchstore.product.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.Comparator;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ProductService {

    private final ProductRepository productRepository;

    /**
     * 1. Lấy sản phẩm Mới nhất (Phân trang)
     */
    public List<ProductHomeResponse> getNewArrivals(Pageable pageable) {
        return productRepository.findByStatusOrderByCreatedAtDesc(ProductStatus.ACTIVE, pageable)
                .stream().map(this::mapToProductHomeResponse).toList();
    }

    /**
     * 2. Lấy sản phẩm Giảm giá (Phân trang)
     */
    public List<ProductHomeResponse> getHotDeals(Pageable pageable) {
        return productRepository.findTopDiscountedProducts(ProductStatus.ACTIVE, pageable)
                .stream().map(this::mapToProductHomeResponse).toList();
    }

    /**
     * 3. Lấy sản phẩm Phổ biến nhất (Phân trang)
     */
    public List<ProductHomeResponse> getPopularProducts(Pageable pageable) {
        return productRepository.findPopularProducts(ProductStatus.ACTIVE, pageable)
                .stream().map(this::mapToProductHomeResponse).toList();
    }

    /**
     * 4. Lấy sản phẩm theo Giới tính (Phân trang)
     */
    public List<ProductHomeResponse> getProductsByGender(Gender gender, Pageable pageable) {
        return productRepository.findByGenderAndStatusOrderByCreatedAtDesc(gender, ProductStatus.ACTIVE, pageable)
                .stream().map(this::mapToProductHomeResponse).toList();
    }

    /**
     * 5. Lấy 1 sản phẩm mới nhất cho khối Configurator ở Trang Home
     */
    public ProductHomeResponse getConfiguratorProduct() {
        Product product = productRepository.findFirstByStatusOrderByCreatedAtDesc(ProductStatus.ACTIVE)
                .orElseThrow(() -> new RuntimeException("No active product found for configurator"));
        return mapToProductHomeResponse(product);
    }

    /**
     * Helper Mapper Entity -> DTO
     */
    private ProductHomeResponse mapToProductHomeResponse(Product product) {
        String mainImageUrl = product.getImages().stream()
                .filter(img -> img.getType() == ImageType.MAIN)
                .map(ProductImage::getUrl)
                .findFirst()
                .orElseGet(() -> product.getImages().stream()
                        .min(Comparator.comparing(ProductImage::getSortOrder))
                        .map(ProductImage::getUrl)
                        .orElse(null));

        BigDecimal minOriginalPrice = product.getVariants().stream()
                .filter(v -> v.getStatus() == ProductStatus.ACTIVE)
                .map(ProductVariant::getOriginalPrice)
                .min(BigDecimal::compareTo)
                .orElse(BigDecimal.ZERO);

        BigDecimal minSalePrice = product.getVariants().stream()
                .filter(v -> v.getStatus() == ProductStatus.ACTIVE && v.getSalePrice() != null)
                .map(ProductVariant::getSalePrice)
                .min(BigDecimal::compareTo)
                .orElse(null);

        return ProductHomeResponse.builder()
                .id(product.getId())
                .name(product.getName())
                .slug(product.getSlug())
                .brandName(product.getBrand() != null ? product.getBrand().getName() : null)
                .brandSlug(product.getBrand() != null ? product.getBrand().getSlug() : null)
                .mainImageUrl(mainImageUrl)
                .minOriginalPrice(minOriginalPrice)
                .minSalePrice(minSalePrice)
                .status(product.getStatus().name())
                .build();
    }
}
