package com.watchstore.product.dto.request;

import com.watchstore.product.enums.ImageType;
import jakarta.validation.constraints.*;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProductImageRequest {

    @NotBlank
    @Size(max = 500)
    private String url;

    @Size(max = 255)
    private String publicId;

    private ImageType type;

    private Integer sortOrder;

    // null = ảnh chung của sản phẩm.
    // Có giá trị = ảnh thuộc phiên bản ở vị trí tương ứng trong danh sách variants.
    private Integer variantIndex;
}