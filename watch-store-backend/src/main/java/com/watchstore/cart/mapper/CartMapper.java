package com.watchstore.cart.mapper;

import com.watchstore.cart.dto.response.*;
import com.watchstore.cart.entity.*;
import com.watchstore.product.entity.*;
import com.watchstore.product.enums.*;

import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.Comparator;
import java.util.List;
import java.util.Objects;

@Component
public class CartMapper {

    public CartResponse toResponse(Cart cart) {

        List<CartItemResponse> items = cart.getItems()
                .stream()
                .map(this::toItemResponse)
                .toList();

        BigDecimal subtotal = items.stream()
                .filter(item -> Boolean.TRUE.equals(
                        item.getPurchasable()
                ))
                .map(CartItemResponse::getSubtotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        int totalQuantity = items.stream()
                .mapToInt(CartItemResponse::getQuantity)
                .sum();

        return CartResponse.builder()
                .id(cart.getId())
                .items(items)
                .totalItems(items.size())
                .totalQuantity(totalQuantity)
                .subtotal(subtotal)
                .build();
    }

    private CartItemResponse toItemResponse(CartItem item) {

        ProductVariant variant = item.getVariant();
        Product product = variant.getProduct();

        BigDecimal unitPrice = variant.getEffectivePrice();

        int availableQuantity = variant.getAvailableQuantity();

        String unavailableReason = null;

        if (product.getStatus() == ProductStatus.OUT_OF_STOCK) {
            unavailableReason = "OUT_OF_STOCK";

        } else if (product.getStatus() != ProductStatus.ACTIVE) {
            unavailableReason = "PRODUCT_UNAVAILABLE";

        } else if (variant.getStatus() == ProductStatus.OUT_OF_STOCK) {
            unavailableReason = "OUT_OF_STOCK";

        } else if (variant.getStatus() != ProductStatus.ACTIVE) {
            unavailableReason = "VARIANT_UNAVAILABLE";

        } else if (availableQuantity <= 0) {
            unavailableReason = "OUT_OF_STOCK";

        } else if (item.getQuantity() > availableQuantity) {
            unavailableReason = "INSUFFICIENT_STOCK";
        }

        List<CartItemResponse.AttributeResponse> attributes =
                variant.getAttributeAssignments()
                        .stream()
                        .map(a -> CartItemResponse.AttributeResponse
                                .builder()
                                .attributeId(a.getAttribute().getId())
                                .attributeName(a.getAttribute().getName())
                                .attributeValueId(
                                        a.getAttributeValue().getId()
                                )
                                .value(a.getAttributeValue().getValue())
                                .colorCode(
                                        a.getAttributeValue().getColorCode()
                                )
                                .build()
                        )
                        .toList();

        return CartItemResponse.builder()
                .id(item.getId())
                .productId(product.getId())
                .variantId(variant.getId())
                .productName(product.getName())
                .productSlug(product.getSlug())
                .sku(variant.getSku())
                .imageUrl(resolveImage(product, variant))
                .attributes(attributes)
                .originalPrice(variant.getOriginalPrice())
                .salePrice(variant.getSalePrice())
                .unitPrice(unitPrice)
                .quantity(item.getQuantity())
                .availableQuantity(availableQuantity)
                .subtotal(unitPrice.multiply(
                        BigDecimal.valueOf(item.getQuantity())
                ))
                .purchasable(unavailableReason == null)
                .unavailableReason(unavailableReason)
                .build();
    }

    private String resolveImage(
            Product product,
            ProductVariant variant
    ) {

        Comparator<ProductImage> comparator =
                Comparator.comparing(
                        (ProductImage image) ->
                                image.getType() != ImageType.MAIN
                ).thenComparing(
                        ProductImage::getSortOrder,
                        Comparator.nullsLast(Integer::compareTo)
                );

        return product.getImages().stream()
                .filter(image -> Objects.equals(
                        image.getVariantId(),
                        variant.getId()
                ))
                .min(comparator)
                .map(ProductImage::getUrl)
                .orElseGet(() -> product.getImages().stream()
                        .filter(image -> image.getVariantId() == null)
                        .min(comparator)
                        .map(ProductImage::getUrl)
                        .orElse(null));
    }
}