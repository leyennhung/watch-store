package com.watchstore.collection.dto.response;

import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CollectionResponse {
    private Long id;
    private Long brandId;
    private String brandName;
    private String name;
    private String slug;
    private String description;
    private String image;
    private String publicId;
    private String status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}