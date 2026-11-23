package com.watchstore.collection.dto.request;

import com.watchstore.collection.entity.CollectionStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class CollectionRequest {

    @NotNull(message = "Thương hiệu không được để trống")
    private Long brandId;

    @NotBlank(message = "Tên bộ sưu tập không được để trống")
    @Size(max = 100, message = "Tên tối đa 100 ký tự")
    private String name;

    @NotBlank(message = "Slug không được để trống")
    @Size(max = 120, message = "Slug tối đa 120 ký tự")
    private String slug;

    private String description;

    @Size(max = 500, message = "Đường dẫn ảnh tối đa 500 ký tự")
    private String image;

    @Size(max = 255)
    private String publicId;

    private CollectionStatus status;
}