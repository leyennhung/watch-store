package com.watchstore.category.dto.request;

import com.watchstore.category.entity.CategoryStatus;
import lombok.Data;

@Data
public class CategoryRequest {
    private String name;
    private String slug;
    private String description;
    private CategoryStatus status;
    private Long parentId;
}
