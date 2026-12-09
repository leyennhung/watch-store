package com.watchstore.product.dto.response;
import lombok.*;

import java.math.BigDecimal;
import java.util.List;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProductDetailResponse {

    private Long id;
    private String name;
    private String slug;
    private String gender;
    private String shortDescription;
    private String description;
    private String status;

    private Brand brand;
    private Collection collection;
    private Movement movement;

    private List<Category> categories;
    private List<VariantAttribute> variantAttributes;

    private List<ProductImageResponse> images;
    private List<ProductVariantResponse> variants;
    private List<ProductSpecificationResponse> specifications;

    private WarrantyResponse warranty;

    private BigDecimal minOriginalPrice;
    private BigDecimal minSalePrice;

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Brand {
        private Long id;
        private String name;
        private String slug;
        private String logo;
    }

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Collection{
        private Long id;
        private String name;
        private String slug;
        private String image;
    }

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Movement {
        private Long id;
        private String name;
    }

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Category {
        private Long id;
        private String name;
        private String slug;
    }

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class VariantAttribute {
        private Long id;
        private String name;
    }

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ProductImageResponse {
        private Long id;
        private String url;
        private String publicId;
        private String type;
        private Integer sortOrder;
        private Long variantId;
    }

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ProductVariantResponse {
        private Long id;
        private String sku;
        private String combinationKey;

        private BigDecimal originalPrice;
        private BigDecimal salePrice;

        private Integer stockQuantity;
        private Integer reservedQuantity;
        private Integer availableQuantity;

        private String status;

        private List<VariantAttributeResponse> attributes;
        private List<ProductImageResponse> images;
    }

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class VariantAttributeResponse {
        private Long attributeId;
        private String attributeName;

        private Long attributeValueId;
        private String value;
        private String colorCode;
    }

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ProductSpecificationResponse {
        private Long id;
        private String name;
        private String unit;
        private String dataType;
        private String valueText;
        private BigDecimal valueNumber;
    }

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class WarrantyResponse {
        private Integer duration;
        private String unit;
        private String description;
    }
}