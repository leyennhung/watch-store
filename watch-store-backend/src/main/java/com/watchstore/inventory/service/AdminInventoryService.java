package com.watchstore.inventory.service;

import com.watchstore.category.dto.response.CategoryResponse;
import com.watchstore.category.entity.Category;
import com.watchstore.inventory.dto.response.InventoryPageResponse;
import com.watchstore.inventory.dto.response.InventoryProductResponse;
import com.watchstore.inventory.dto.response.InventoryVariantResponse;
import com.watchstore.inventory.enums.InventoryStockStatus;
import com.watchstore.inventory.repository.InventoryQueryRepository;

import com.watchstore.product.dto.response.VariantAttributeResponse;
import com.watchstore.product.entity.Product;
import com.watchstore.product.entity.ProductImage;
import com.watchstore.product.entity.ProductVariant;
import com.watchstore.product.entity.VariantAttributeValue;

import lombok.RequiredArgsConstructor;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.*;
import java.util.function.Function;
import java.util.stream.Collectors;

import static org.springframework.http.HttpStatus.NOT_FOUND;

@Service
@RequiredArgsConstructor
public class AdminInventoryService {

    private final InventoryQueryRepository inventoryRepository;

    // =====================================================
    // 1. DANH SÁCH TỒN KHO THEO SẢN PHẨM
    // =====================================================

    @Transactional(readOnly = true)
    public InventoryPageResponse<InventoryProductResponse> getProducts(
            String keyword,
            Pageable pageable
    ) {
        Page<Product> page = inventoryRepository.findInventoryProducts(
                normalizeKeyword(keyword),
                pageable
        );

        if (page.isEmpty()) {
            return InventoryPageResponse.empty(page);
        }

        List<Long> productIds = page.getContent()
                .stream()
                .map(Product::getId)
                .toList();
        Map<Long, List<CategoryResponse>> categoriesByProduct =
                new HashMap<>();

        List<Product> productsWithCategories =
                inventoryRepository.findProductsWithCategories(productIds);

        for (Product product : productsWithCategories) {

            List<CategoryResponse> categories = product.getCategories()
                    .stream()
                    .sorted(Comparator.comparing(Category::getId))
                    .map(category -> CategoryResponse.builder()
                            .id(category.getId())
                            .name(category.getName())
                            .slug(category.getSlug())
                            .description(category.getDescription())
                            .status(
                                    category.getStatus() == null
                                            ? null
                                            : category.getStatus().name()
                            )
                            .parentId(
                                    category.getParent() == null
                                            ? null
                                            : category.getParent().getId()
                            )
                            .children(List.of())
                            .build()
                    )
                    .toList();

            categoriesByProduct.put(product.getId(), categories);
        }

        Map<Long, InventoryQueryRepository.ProductInventorySummary>
                summaries = inventoryRepository
                .summarizeProducts(productIds)
                .stream()
                .collect(Collectors.toMap(
                        InventoryQueryRepository
                                .ProductInventorySummary::getProductId,
                        Function.identity()
                ));

        Map<Long, List<ProductImage>> imagesByProduct =
                inventoryRepository.findProductImages(productIds)
                        .stream()
                        .collect(Collectors.groupingBy(
                                img -> img.getProduct().getId()
                        ));

        Page<InventoryProductResponse> result = page.map(product -> {
            var summary = summaries.get(product.getId());

            long variantCount = summary == null
                    ? 0L : summary.getVariantCount();

            long totalStock = summary == null
                    ? 0L : summary.getTotalStock();

            long totalReserved = summary == null
                    ? 0L : summary.getTotalReserved();

            long totalAvailable = summary == null
                    ? 0L : summary.getTotalAvailable();

            long lowCount = summary == null
                    ? 0L : summary.getLowStockVariants();

            long outCount = summary == null
                    ? 0L : summary.getOutOfStockVariants();

            return InventoryProductResponse.builder()
                    .id(product.getId())
                    .name(product.getName())
                    .slug(product.getSlug())

                    .brandName(
                            product.getBrand() == null
                                    ? null
                                    : product.getBrand().getName()
                    )
                    .brandSlug(
                            product.getBrand() == null
                                    ? null
                                    : product.getBrand().getSlug()
                    )

                    .categories(
                            categoriesByProduct.getOrDefault(
                                    product.getId(),
                                    List.of()
                            )
                    )

                    .collectionName(
                            product.getCollection() == null
                                    ? null
                                    : product.getCollection().getName()
                    )

                    .movementName(
                            product.getMovement() == null
                                    ? null
                                    : product.getMovement().getName()
                    )

                    .imageUrl(
                            resolveProductImage(
                                    imagesByProduct.get(product.getId())
                            )
                    )

                    .minOriginalPrice(
                            summary == null
                                    ? null
                                    : summary.getMinOriginalPrice()
                    )
                    .minSalePrice(
                            summary == null
                                    ? null
                                    : summary.getMinSalePrice()
                    )

                    .status(
                            product.getStatus() == null
                                    ? null
                                    : product.getStatus().name()
                    )

                    .totalVariants(variantCount)
                    .totalStock(totalStock)
                    .totalReserved(totalReserved)
                    .totalAvailable(totalAvailable)
                    .lowStockVariants(lowCount)
                    .outOfStockVariants(outCount)

                    .stockStatus(
                            resolveProductStatus(
                                    variantCount,
                                    totalAvailable,
                                    lowCount,
                                    outCount
                            )
                    )
                    .build();
        });

        return InventoryPageResponse.from(result);
    }

    // =====================================================
    // 2. DANH SÁCH VARIANT CỦA MỘT SẢN PHẨM
    // =====================================================

    @Transactional(readOnly = true)
    public InventoryPageResponse<InventoryVariantResponse> getVariants(
            Long productId,
            String keyword,
            Pageable pageable
    ) {
        if (!inventoryRepository.existsById(productId)) {
            throw new ResponseStatusException(
                    NOT_FOUND,
                    "Không tìm thấy sản phẩm"
            );
        }

        Page<ProductVariant> page =
                inventoryRepository.findInventoryVariants(
                        productId,
                        normalizeKeyword(keyword),
                        pageable
                );

        if (page.isEmpty()) {
            return InventoryPageResponse.empty(page);
        }

        List<Long> variantIds = page.getContent()
                .stream()
                .map(ProductVariant::getId)
                .toList();

        Map<Long, List<VariantAttributeResponse>> attributesByVariant =
                new HashMap<>();

        List<VariantAttributeValue> assignments =
                inventoryRepository.findVariantAttributes(variantIds);

        for (VariantAttributeValue assignment : assignments) {
            Long variantId = assignment.getVariant().getId();

            VariantAttributeResponse attribute =
                    VariantAttributeResponse.builder()
                            .attributeName(
                                    assignment.getAttribute().getName()
                            )
                            .attributeValue(
                                    assignment.getAttributeValue().getValue()
                            )
                            .build();

            attributesByVariant
                    .computeIfAbsent(
                            variantId,
                            ignored -> new ArrayList<>()
                    )
                    .add(attribute);
        }

        List<ProductImage> images =
                inventoryRepository.findProductImages(
                        List.of(productId)
                );

        Page<InventoryVariantResponse> result = page.map(variant -> {
            List<VariantAttributeResponse> attributes =
                    attributesByVariant.getOrDefault(
                            variant.getId(),
                            List.of()
                    );

            int stock = nonNegative(variant.getStockQuantity());
            int reserved = nonNegative(variant.getReservedQuantity());
            int available = stock - reserved;

            int minStock = nonNegative(variant.getMinStock());

            return InventoryVariantResponse.builder()
                    .variantId(variant.getId())
                    .productId(productId)
                    .sku(variant.getSku())
                    .variantName(buildVariantName(
                            attributes,
                            variant.getSku()
                    ))
                    .imageUrl(resolveVariantImage(
                            images,
                            variant.getId()
                    ))
                    .attributes(attributes)
                    .originalPrice(variant.getOriginalPrice())
                    .salePrice(variant.getSalePrice())
                    .averageCost(variant.getAverageCost())
                    .stockQuantity(stock)
                    .reservedQuantity(reserved)
                    .availableQuantity(available)
                    .minStock(minStock)
                    .location(variant.getLocation())
                    .stockStatus(resolveVariantStatus(
                            available,
                            minStock
                    ))
                    .build();
        });

        return InventoryPageResponse.from(result);
    }

    // =====================================================
    // HELPER
    // =====================================================

    private String normalizeKeyword(String keyword) {
        if (keyword == null || keyword.isBlank()) {
            return null;
        }
        return keyword.trim();
    }

    private int nonNegative(Integer value) {
        return value == null ? 0 : value;
    }

    private InventoryStockStatus resolveVariantStatus(
            int available,
            int minStock
    ) {
        if (available <= 0) {
            return InventoryStockStatus.OUT;
        }

        if (available <= minStock) {
            return InventoryStockStatus.LOW;
        }

        return InventoryStockStatus.OK;
    }

    private InventoryStockStatus resolveProductStatus(
            long variantCount,
            long totalAvailable,
            long lowCount,
            long outCount
    ) {
        if (variantCount == 0 || totalAvailable <= 0) {
            return InventoryStockStatus.OUT;
        }

        if (lowCount > 0 || outCount > 0) {
            return InventoryStockStatus.LOW;
        }

        return InventoryStockStatus.OK;
    }

    private String buildVariantName(
            List<VariantAttributeResponse> attributes,
            String fallbackSku
    ) {
        if (attributes.isEmpty()) {
            return fallbackSku;
        }

        return attributes.stream()
                .map(VariantAttributeResponse::getAttributeValue)
                .filter(Objects::nonNull)
                .collect(Collectors.joining(" - "));
    }

    private String resolveProductImage(List<ProductImage> images) {
        if (images == null || images.isEmpty()) {
            return null;
        }

        return images.stream()
                .filter(img -> img.getVariantId() == null)
                .map(ProductImage::getUrl)
                .findFirst()
                .orElseGet(() -> images.get(0).getUrl());
    }

    private String resolveVariantImage(
            List<ProductImage> images,
            Long variantId
    ) {
        return images.stream()
                .filter(img -> variantId.equals(img.getVariantId()))
                .map(ProductImage::getUrl)
                .findFirst()
                .orElseGet(() -> resolveProductImage(images));
    }
}