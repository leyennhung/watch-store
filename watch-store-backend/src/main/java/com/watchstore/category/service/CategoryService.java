package com.watchstore.category.service;

import com.watchstore.category.dto.response.CategoryResponse;
import com.watchstore.category.entity.Category;
import com.watchstore.category.entity.CategoryStatus;
import com.watchstore.category.repository.CategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class CategoryService {

    private final CategoryRepository categoryRepository;

     //Danh sách category đang ACTIVE.
    public List<CategoryResponse> getCategories() {
        return categoryRepository
                .findByStatus(CategoryStatus.ACTIVE)
                .stream()
                .map(this::toResponse)
                .toList();
    }

     // Danh sách category (Admin)
    public List<CategoryResponse> getAll() {

        return categoryRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    //Lấy category theo ID.
    public CategoryResponse getById(Long id) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Không tìm thấy category với ID: " + id));
        return toResponse(category);
    }

     // Mapping Category entity sang CategoryResponse.
    private CategoryResponse toResponse(Category category) {

        return CategoryResponse.builder()
                .id(category.getId())
                .name(category.getName())
                .slug(category.getSlug())
                .description(category.getDescription())
                .status(category.getStatus() != null
                                ? category.getStatus().name()
                                : null
                )
                .parentId(category.getParent() != null
                                ? category.getParent().getId()
                                : null
                )
                .build();
    }
}