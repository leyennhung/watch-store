package com.watchstore.brand.service;

import com.watchstore.brand.dto.response.BrandResponse;
import com.watchstore.brand.entity.Brand;
import com.watchstore.brand.entity.BrandStatus;
import com.watchstore.brand.repository.BrandRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class BrandService {

    private final BrandRepository brandRepository;

     // Lấy toàn bộ danh sách Thương hiệu đang hoạt động
    public List<BrandResponse> getAllActiveBrands() {
        return brandRepository.findByStatus(BrandStatus.ACTIVE).stream()
                .map(this::mapToBrandResponse)
                .toList();
    }

    // Lấy danh sách tất cả brand (Admin)
    public  List<BrandResponse> getAllBrands() {
        return brandRepository.findAll().stream()
                .map(this::mapToBrandResponse)
                .toList();
    }

     // Lấy chi tiết Thương hiệu theo Slug
    public BrandResponse getBrandBySlug(String slug) {
        Brand brand = brandRepository.findBySlug(slug)
                .orElseThrow(() -> new RuntimeException("Brand not found with slug: " + slug));
        return mapToBrandResponse(brand);
    }

    private BrandResponse mapToBrandResponse(Brand brand) {
        return BrandResponse.builder()
                .id(brand.getId())
                .name(brand.getName())
                .slug(brand.getSlug())
                .logo(brand.getLogo())
                .country(brand.getCountry())
                .description(brand.getDescription())
               .status(brand.getStatus() != null
                                ? brand.getStatus().name()
                                : null
                )
                .build();
    }
}