package com.watchstore.product.mapper;

import com.watchstore.category.entity.Category;
import com.watchstore.product.dto.response.ProductDetailResponse;
import com.watchstore.product.dto.response.ProductResponse;
import com.watchstore.product.entity.*;
import com.watchstore.product.enums.ImageType;
import com.watchstore.product.enums.ProductStatus;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.Comparator;
import java.util.List;
import java.util.Objects;

@Component
public class ProductDetailMapper {

//    Mapper product

    public ProductResponse mapToProductResponse(Product product) {

        String mainImageUrl = product.getImages().stream()
                .filter(img -> img.getType() == ImageType.MAIN)
                .min(Comparator.comparing(
                        ProductImage::getSortOrder,
                        Comparator.nullsLast(Integer::compareTo)
                ))
                .map(ProductImage::getUrl)
                .orElseGet(() -> product.getImages().stream()
                        .min(Comparator.comparing(
                                ProductImage::getSortOrder,
                                Comparator.nullsLast(Integer::compareTo)
                        ))
                        .map(ProductImage::getUrl)
                        .orElse(null));

        BigDecimal minOriginalPrice = product.getVariants().stream()
                .filter(v -> v.getStatus() == ProductStatus.ACTIVE)
                .map(ProductVariant::getOriginalPrice)
                .filter(Objects::nonNull)
                .min(BigDecimal::compareTo)
                .orElse(BigDecimal.ZERO);

        BigDecimal minSalePrice = product.getVariants().stream()
                .filter(v -> v.getStatus() == ProductStatus.ACTIVE)
                .map(ProductVariant::getSalePrice)
                .filter(Objects::nonNull)
                .min(BigDecimal::compareTo)
                .orElse(null);

        var category = product.getCategories().stream()
                .min(Comparator.comparing(Category::getId));

        return ProductResponse.builder()
                .id(product.getId())
                .name(product.getName())
                .slug(product.getSlug())
                .brandName(product.getBrand() != null
                        ? product.getBrand().getName() : null)
                .brandSlug(product.getBrand() != null
                        ? product.getBrand().getSlug() : null)
                .categoryName(category.map(Category::getName).orElse(null))
                .categorySlug(category.map(Category::getSlug).orElse(null))
                .mainImageUrl(mainImageUrl)
                .minOriginalPrice(minOriginalPrice)
                .minSalePrice(minSalePrice)
                .status(product.getStatus() != null
                        ? product.getStatus().name() : null)
                .build();
    }

    public ProductDetailResponse toResponse(Product product) {
        return toResponse(product, false);
    }

    public ProductDetailResponse toAdminResponse(Product product) {
        return toResponse(product, true);
    }

    public ProductDetailResponse toResponse(Product product, boolean includeInactiveVariants) {

        List<ProductDetailResponse.ProductImageResponse> images =
                product.getImages().stream()
                        .sorted(Comparator.comparing(
                                ProductImage::getSortOrder,
                                Comparator.nullsLast(Integer::compareTo)
                        ))
                        .map(this::toImageResponse)
                        .toList();

        List<ProductDetailResponse.ProductVariantResponse> variants =
                product.getVariants().stream()
                        .filter(v -> includeInactiveVariants
                                || v.getStatus() == ProductStatus.ACTIVE)
                        .sorted(Comparator.comparing(ProductVariant::getId))
                        .map(v -> toVariantResponse(v, product))
                        .toList();

        List<ProductDetailResponse.ProductSpecificationResponse> specifications =
                product.getSpecificationValues().stream()
                        .map(this::toSpecificationResponse)
                        .toList();

        BigDecimal minOriginalPrice = product.getVariants().stream()
                .filter(v -> v.getStatus() == ProductStatus.ACTIVE)
                .map(ProductVariant::getOriginalPrice)
                .filter(Objects::nonNull)
                .min(BigDecimal::compareTo)
                .orElse(BigDecimal.ZERO);

        BigDecimal minSalePrice = product.getVariants().stream()
                .filter(v -> v.getStatus() == ProductStatus.ACTIVE)
                .map(ProductVariant::getSalePrice)
                .filter(Objects::nonNull)
                .min(BigDecimal::compareTo)
                .orElse(null);

        return ProductDetailResponse.builder()
                .id(product.getId())
                .name(product.getName())
                .slug(product.getSlug())
                .gender(product.getGender() != null
                        ? product.getGender().name() : null)
                .shortDescription(product.getShortDescription())
                .description(product.getDescription())
                .status(product.getStatus() != null
                        ? product.getStatus().name() : null)

                .brand(toBrandInfo(product.getBrand()))
                .collection(toCollectionInfo(product.getCollection()))
                .movement(toMovementInfo(product.getMovement()))

                .categories(
                        product.getCategories().stream()
                                .map(category ->
                                        ProductDetailResponse.Category.builder()
                                                .id(category.getId())
                                                .name(category.getName())
                                                .slug(category.getSlug())
                                                .build()
                                )
                                .toList()
                )

                .variantAttributes(
                        product.getVariantAttributes().stream()
                                .map(attribute ->
                                        ProductDetailResponse.VariantAttribute.builder()
                                                .id(attribute.getId())
                                                .name(attribute.getName())
                                                .build()
                                )
                                .toList()
                )

                .images(images)
                .variants(variants)
                .specifications(specifications)
                .warranty(toWarrantyResponse(product.getWarrantyPolicy()))

                .minOriginalPrice(minOriginalPrice)
                .minSalePrice(minSalePrice)
                .build();
    }

//Brand
    private ProductDetailResponse.Brand toBrandInfo(
            com.watchstore.brand.entity.Brand brand
    ) {
        if (brand == null) return null;

        return ProductDetailResponse.Brand.builder()
                .id(brand.getId())
                .name(brand.getName())
                .slug(brand.getSlug())
                .logo(brand.getLogo())
                .build();
    }

// Collection
    private ProductDetailResponse.Collection toCollectionInfo(
            com.watchstore.collection.entity.Collection collection) {
        if (collection == null) return null;

        return ProductDetailResponse.Collection.builder()
                .id(collection.getId())
                .name(collection.getName())
                .slug(collection.getSlug())
                .image(collection.getImage())
                .build();
    }

//Movement
    private ProductDetailResponse.Movement toMovementInfo(
            com.watchstore.movement.entity.Movement movement
    ) {
        if (movement == null) return null;

        return ProductDetailResponse.Movement.builder()
                .id(movement.getId())
                .name(movement.getName())
                .build();
    }

//Image
    private ProductDetailResponse.ProductImageResponse toImageResponse(
            ProductImage image
    ) {
        return ProductDetailResponse.ProductImageResponse.builder()
                .id(image.getId())
                .url(image.getUrl())
                .publicId(image.getPublicId())
                .type(image.getType() != null
                        ? image.getType().name() : null)
                .sortOrder(image.getSortOrder())
                .variantId(image.getVariantId())
                .build();
    }

//    Variant
    private ProductDetailResponse.ProductVariantResponse toVariantResponse(
            ProductVariant variant,
            Product product
    ) {

        List<ProductDetailResponse.VariantAttributeResponse> attributes =
                variant.getAttributeAssignments().stream()
                        .map(assignment ->
                                ProductDetailResponse.VariantAttributeResponse.builder()
                                        .attributeId(
                                                assignment.getAttribute().getId()
                                        )
                                        .attributeName(
                                                assignment.getAttribute().getName()
                                        )
                                        .attributeValueId(
                                                assignment.getAttributeValue().getId()
                                        )
                                        .value(
                                                assignment.getAttributeValue().getValue()
                                        )
                                        .colorCode(
                                                assignment.getAttributeValue().getColorCode()
                                        )
                                        .build()
                        )
                        .toList();

        List<ProductDetailResponse.ProductImageResponse> variantImages =
                product.getImages().stream()
                        .filter(image ->
                                Objects.equals(
                                        image.getVariantId(),
                                        variant.getId()
                                )
                        )
                        .sorted(Comparator.comparing(
                                ProductImage::getSortOrder,
                                Comparator.nullsLast(Integer::compareTo)
                        ))
                        .map(this::toImageResponse)
                        .toList();

        int stock = variant.getStockQuantity() != null
                ? variant.getStockQuantity() : 0;

        int reserved = variant.getReservedQuantity() != null
                ? variant.getReservedQuantity() : 0;

        return ProductDetailResponse.ProductVariantResponse.builder()
                .id(variant.getId())
                .sku(variant.getSku())
                .combinationKey(variant.getCombinationKey())
                .originalPrice(variant.getOriginalPrice())
                .salePrice(variant.getSalePrice())
                .stockQuantity(stock)
                .reservedQuantity(reserved)
                .availableQuantity(variant.getAvailableQuantity())
                .status(variant.getStatus() != null
                        ? variant.getStatus().name() : null)
                .attributes(attributes)
                .images(variantImages)
                .build();
    }

//Specification
    private ProductDetailResponse.ProductSpecificationResponse
    toSpecificationResponse(ProductSpecificationValue value) {

        Specification specification = value.getSpecification();

        return ProductDetailResponse.ProductSpecificationResponse.builder()
                .id(specification.getId())
                .name(specification.getName())
                .unit(specification.getUnit())
                .dataType(specification.getDataType() != null
                        ? specification.getDataType().name() : null)
                .valueText(value.getValueText())
                .valueNumber(value.getValueNumber())
                .build();
    }

// Warranty
    private ProductDetailResponse.WarrantyResponse toWarrantyResponse(WarrantyPolicy warranty) {
        if (warranty == null) return null;

        return ProductDetailResponse.WarrantyResponse.builder()
                .duration(warranty.getDuration())
                .unit(warranty.getUnit() != null
                        ? warranty.getUnit().name() : null)
                .description(warranty.getDescription())
                .build();
    }
}

