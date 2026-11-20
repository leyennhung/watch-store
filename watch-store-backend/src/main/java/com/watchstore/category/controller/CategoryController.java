package com.watchstore.category.controller;

import com.watchstore.category.dto.response.CategoryResponse;
import com.watchstore.category.service.CategoryService;

import lombok.RequiredArgsConstructor;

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
}