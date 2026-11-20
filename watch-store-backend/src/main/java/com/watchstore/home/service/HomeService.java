package com.watchstore.home.service;

import com.watchstore.product.dto.response.ProductResponse;
import com.watchstore.product.entity.Product;
import com.watchstore.product.entity.ProductImage;
import com.watchstore.product.entity.ProductVariant;
import com.watchstore.product.enums.ImageType;
import com.watchstore.product.enums.ProductStatus;
import com.watchstore.product.repository.ProductRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.Comparator;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class HomeService {

    private final ProductRepository productRepository;

     // New products
    public List<ProductResponse> getNewProducts(Integer limit) {
        int safeLimit = normalizeLimit(limit, 12);

        List<Product> products = productRepository.findByStatusOrderByCreatedAtDesc(
                        ProductStatus.ACTIVE,
                        PageRequest.of(0, safeLimit)
                );

        return products.stream()
                .map(this::toProductResponse)
                .toList();
    }

    // Sale product
    public List<ProductResponse> getSaleProducts() {
        List<Product> products = productRepository.findTopDiscountedProducts(
                        ProductStatus.ACTIVE,
                        PageRequest.of(0, 8)
                );

        return products.stream()
                .map(this::toProductResponse)
                .toList();
    }

    // popular products
    public List<ProductResponse> getPopularProducts(Integer limit) {
        int safeLimit = normalizeLimit(limit, 12);
        List<Product> products =
                productRepository.findPopularProducts(
                        ProductStatus.ACTIVE,
                        PageRequest.of(0, safeLimit)
                );

        return products.stream()
                .map(this::toProductResponse)
                .toList();
    }

    /**
     * 5. Lấy 1 sản phẩm mới nhất cho khối Configurator ở Trang Home
     */
    public ProductResponse getConfiguratorProduct() {
        Product product = productRepository.findFirstByStatusOrderByCreatedAtDesc(ProductStatus.ACTIVE)
                .orElseThrow(() -> new RuntimeException("No active product found for configurator"));
        return toProductResponse(product);
    }

    // MAPPING
    private ProductResponse toProductResponse(Product product) {
        // Brand
        String brandName = null;
        String brandSlug = null;

        if (product.getBrand() != null) {
            brandName = product.getBrand().getName();
            brandSlug = product.getBrand().getSlug();
        }

        // Category
        String categoryName = null;
        String categorySlug = null;

        if (product.getCategories() != null && !product.getCategories().isEmpty()) {

            var category = product.getCategories()
                    .stream()
                    .findFirst()
                    .orElse(null);

            if (category != null) {
                categoryName = category.getName();
                categorySlug = category.getSlug();
            }
        }

        // Main image
        String mainImageUrl = null;

        if (product.getImages() != null) {
            mainImageUrl = product.getImages()
                    .stream()
                    .filter(image -> image.getType() == ImageType.MAIN)
                    .sorted(Comparator.comparing(
                            ProductImage::getSortOrder,
                            Comparator.nullsLast(Integer::compareTo)
                    ))
                    .map(ProductImage::getUrl)
                    .findFirst()
                    .orElse(null);
        }

        // Minimum original price
        BigDecimal minOriginalPrice = null;
        if (product.getVariants() != null && !product.getVariants().isEmpty()) {
            minOriginalPrice = product.getVariants()
                    .stream()
                    .map(ProductVariant::getOriginalPrice)
                    .filter(price -> price != null)
                    .min(BigDecimal::compareTo)
                    .orElse(null);
        }

        // Minimum sale price
        BigDecimal minSalePrice = null;
        if (product.getVariants() != null && !product.getVariants().isEmpty()) {
            minSalePrice = product.getVariants()
                    .stream()
                    .map(ProductVariant::getSalePrice)
                    .filter(price -> price != null)
                    .filter(price -> price.compareTo(BigDecimal.ZERO) > 0)
                    .min(BigDecimal::compareTo)
                    .orElse(null);
        }

        return ProductResponse.builder()
                .id(product.getId())
                .name(product.getName())
                .slug(product.getSlug())
                .brandName(brandName)
                .brandSlug(brandSlug)
                .categoryName(categoryName)
                .categorySlug(categorySlug)
                .mainImageUrl(mainImageUrl)
                .minOriginalPrice(minOriginalPrice)
                .minSalePrice(minSalePrice)
                .status(
                        product.getStatus() != null
                                ? product.getStatus().name()
                                : null
                )
                .build();
    }

     // Limit sản phẩm từ 8 đến 12.
    private int normalizeLimit(Integer limit, int defaultLimit) {
        if (limit == null) {
            return defaultLimit;
        }
        return Math.max(8, Math.min(limit, 12));
    }
}