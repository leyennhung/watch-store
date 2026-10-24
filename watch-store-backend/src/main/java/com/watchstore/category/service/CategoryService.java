package com.watchstore.category.service;


import com.watchstore.category.dto.response.CategoryResponse;
import com.watchstore.category.entity.Category;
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

    /**
     * Lấy danh sách Danh mục dưới dạng cây Cấu trúc (Tree: Cha -> Các con)
     * Thích hợp render Header Navbar
     */
    public List<CategoryResponse> getCategoryTree() {
        // Chỉ lấy các danh mục gốc (không có parent_id)
        List<Category> rootCategories = categoryRepository.findByParentIsNullAndStatus("ACTIVE");
        return rootCategories.stream()
                .map(this::mapToCategoryTreeResponse)
                .toList();
    }

    /**
     * Lấy danh sách phẳng (Flat list) phục vụ cho Filter Sidebar
     */
    public List<CategoryResponse> getAllActiveCategories() {
        return categoryRepository.findByStatus("ACTIVE").stream()
                .map(c -> CategoryResponse.builder()
                        .id(c.getId())
                        .name(c.getName())
                        .slug(c.getSlug())
                        .description(c.getDescription())
                        .parentId(c.getParent() != null ? c.getParent().getId() : null)
                        .build())
                .toList();
    }

    private CategoryResponse mapToCategoryTreeResponse(Category category) {
        List<CategoryResponse> children = category.getChildren().stream()
                .filter(c -> "ACTIVE".equals(c.getStatus()))
                .map(this::mapToCategoryTreeResponse)
                .toList();

        return CategoryResponse.builder()
                .id(category.getId())
                .name(category.getName())
                .slug(category.getSlug())
                .description(category.getDescription())
                .parentId(category.getParent() != null ? category.getParent().getId() : null)
                .children(children)
                .build();
    }
}