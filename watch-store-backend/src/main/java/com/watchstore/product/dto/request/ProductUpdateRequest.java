package com.watchstore.product.dto.request;

import com.watchstore.product.enums.Gender;
import com.watchstore.product.enums.ProductStatus;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
public class ProductUpdateRequest {

    @NotBlank
    @Size(max = 150)
    private String name;

    @NotBlank
    @Size(max = 180)
    private String slug;

    @NotNull
    private Long brandId;

    private Long collectionId;
    private Long movementId;
    private Gender gender;
    private String shortDescription;
    private String description;
    private ProductStatus status;

    @NotEmpty
    private List<Long> categoryIds;

    @NotEmpty
    private List<Long> variantAttributeIds;

    @Valid
    @NotEmpty
    private List<VariantUpdate> variants;

    @Valid
    private List<ImageUpdate> images;

    @Valid
    private List<ProductSpecificationRequest> specifications;

    @Valid
    private ProductWarrantyRequest warranty;

    @Getter
    @Setter
    public static class VariantUpdate extends ProductVariantRequest {
        private Long id;
    }

    @Getter
    @Setter
    public static class ImageUpdate extends ProductImageRequest {
        private Long id;
    }
}