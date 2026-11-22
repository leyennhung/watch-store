package com.watchstore.category.controller;

import com.watchstore.category.dto.request.CategoryRequest;
import com.watchstore.category.dto.response.CategoryResponse;
import com.watchstore.category.service.CategoryService;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/categories")
@RequiredArgsConstructor
public class CategoryController {
    private final CategoryService categoryService;

     // Category đang ACTIVE - dùng cho Home.
    @GetMapping("/active")
    public List<CategoryResponse> getCategories() {
        return categoryService.getCategories();
    }

    // Tất cả category - dùng cho Admin.
    @GetMapping
    public List<CategoryResponse> getAll() {
        return categoryService.getAll();
    }

     // Chi tiết category theo ID.
    @GetMapping("/{id}")
    public CategoryResponse getById(@PathVariable Long id) {
        return categoryService.getById(id);
    }
    // Thêm category
    @PostMapping
    public ResponseEntity<CategoryResponse> create(@RequestBody CategoryRequest request) {
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(categoryService.create(request));
    }

    // Sửa category
    @PutMapping("/{id}")
    public CategoryResponse update(@PathVariable Long id, @RequestBody CategoryRequest request) {
        return categoryService.update(id, request);
    }

    // Xóa category
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        categoryService.delete(id);
        return ResponseEntity.noContent().build();
    }
}