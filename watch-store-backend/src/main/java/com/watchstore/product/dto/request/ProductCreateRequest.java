package com.watchstore.product.dto.request;
import com.watchstore.product.enums.Gender;
import com.watchstore.product.enums.ProductStatus;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import lombok.*;

import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProductCreateRequest {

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

    @NotEmpty
    @Valid
    private List<ProductVariantRequest> variants;

    @Valid
    private List<ProductImageRequest> images;

    @Valid
    private List<ProductSpecificationRequest> specifications;

    @Valid
    private ProductWarrantyRequest warranty;
}