package com.watchstore.category.service;

import com.watchstore.category.dto.request.CategoryRequest;
import com.watchstore.category.dto.response.CategoryResponse;
import com.watchstore.category.entity.Category;
import com.watchstore.category.entity.CategoryStatus;
import com.watchstore.category.repository.CategoryRepository;
import com.watchstore.product.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class CategoryService {

    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;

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

    // CREATE
    @Transactional
    public CategoryResponse create(CategoryRequest request) {
        if (request.getName() == null || request.getName().isBlank()) {
            throw new IllegalArgumentException("Tên danh mục không được để trống");
        }
        if (request.getSlug() == null || request.getSlug().isBlank()) {
            throw new IllegalArgumentException("Slug không được để trống");
        }
        if (categoryRepository.existsBySlug(request.getSlug())) {
            throw new IllegalArgumentException("Slug đã tồn tại");
        }
        Category parent = null;
        if (request.getParentId() != null) {
            parent = categoryRepository.findById(request.getParentId())
                    .orElseThrow(() -> new IllegalArgumentException("Danh mục cha không tồn tại"));
        }
        Category category = Category.builder()
                .name(request.getName())
                .slug(request.getSlug())
                .description(request.getDescription())
                .status(request.getStatus() != null ? request.getStatus() : CategoryStatus.ACTIVE)
                .parent(parent)
                .build();
        Category saved = categoryRepository.save(category);
        return toResponse(saved);
    }

    // UPDATE
    @Transactional
    public CategoryResponse update(Long id, CategoryRequest request) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy danh mục ID: " + id));
        if (request.getName() == null || request.getName().isBlank()) {
            throw new IllegalArgumentException("Tên danh mục không được để trống");
        }

        if (request.getSlug() == null || request.getSlug().isBlank()) {
            throw new IllegalArgumentException("Slug không được để trống");
        }

        if (categoryRepository.existsBySlugAndIdNot(request.getSlug(), id)) {
            throw new IllegalArgumentException("Slug đã tồn tại");
        }
        Category parent = null;
        if (request.getParentId() != null) {
            if (request.getParentId().equals(id)) {
                throw new IllegalArgumentException("Danh mục không thể là cha của chính nó");
            }

            parent = categoryRepository.findById(request.getParentId())
                    .orElseThrow(() -> new IllegalArgumentException("Danh mục cha không tồn tại"));

            // Không cho phép chọn danh mục con/cháu làm cha.
            Category ancestor = parent;

            while (ancestor != null) {
                if (ancestor.getId().equals(id)) {
                    throw new IllegalArgumentException("Không thể tạo vòng lặp danh mục cha-con");
                }
                ancestor = ancestor.getParent();
            }
        }
        category.setName(request.getName());
        category.setSlug(request.getSlug());
        category.setDescription(request.getDescription());
        category.setParent(parent);
        if (request.getStatus() != null) {
            category.setStatus(request.getStatus());
        }
        Category updated = categoryRepository.save(category);
        return toResponse(updated);
    }

    // DELETE
    @Transactional
    public void delete(Long id) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Không tìm thấy danh mục ID: " + id
                ));

        if (categoryRepository.existsByParent_Id(id)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Không thể xóa danh mục vì đang có danh mục con"
            );
        }

        if (productRepository.existsByCategoryId(id)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Không thể xóa danh mục vì đang có sản phẩm sử dụng"
            );
        }

        categoryRepository.delete(category);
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