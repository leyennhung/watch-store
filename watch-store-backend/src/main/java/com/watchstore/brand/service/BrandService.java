package com.watchstore.brand.service;

import com.watchstore.brand.dto.request.BrandRequest;
import com.watchstore.brand.dto.response.BrandResponse;
import com.watchstore.brand.entity.Brand;
import com.watchstore.brand.entity.BrandStatus;
import com.watchstore.brand.repository.BrandRepository;
import com.watchstore.collection.repository.CollectionRepository;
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
public class BrandService {

    private final BrandRepository brandRepository;
    private final ProductRepository productRepository;
    private final CollectionRepository collectionRepository;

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
                .orElseThrow(() -> new RuntimeException( "Không tìm thấy thương hiệu với slug: " + slug));
        return mapToBrandResponse(brand);
    }

    // Create
    @Transactional
    public BrandResponse create(BrandRequest request) {
        // Kiểm tra slug trùng
        if (brandRepository.existsBySlug(request.getSlug())) {
            throw new IllegalArgumentException("Slug thương hiệu đã tồn tại");
        }

        Brand brand = Brand.builder()
                .name(request.getName())
                .slug(request.getSlug())
                .country(request.getCountry())
                .logo(request.getLogo())
                .publicId(request.getPublicId())
                .description(request.getDescription())
                .status(request.getStatus() != null
                                ? request.getStatus()
                                : BrandStatus.ACTIVE
                )
                .build();
        Brand saved = brandRepository.save(brand);
        return mapToBrandResponse(saved);
    }

    // Update brand
    @Transactional
    public BrandResponse update(Long id, BrandRequest request) {
        Brand brand = brandRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy thương hiệu ID: " + id));
        // Kiểm tra slug trùng với brand khác
        if (brandRepository.existsBySlugAndIdNot(request.getSlug(), id)) {
            throw new IllegalArgumentException("Slug thương hiệu đã tồn tại");
        }

        brand.setName(request.getName());
        brand.setSlug(request.getSlug());
        brand.setCountry(request.getCountry());
        brand.setLogo(request.getLogo());
        brand.setPublicId(request.getPublicId());
        brand.setDescription(request.getDescription());

        // Chỉ cập nhật status nếu request có truyền
        if (request.getStatus() != null) {
            brand.setStatus(request.getStatus());
        }
        Brand updated = brandRepository.save(brand);
        return mapToBrandResponse(updated);
    }

    // Delete brand
    @Transactional
    public void delete(Long id) {
        Brand brand = brandRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Không tìm thấy thương hiệu ID: " + id
                ));

        if (productRepository.existsByBrandId(id)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Không thể xóa thương hiệu vì đang có sản phẩm liên kết."
            );
        }

        if (collectionRepository.existsByBrandId(id)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Không thể xóa thương hiệu vì đang có bộ sưu tập liên kết."
            );
        }

        brandRepository.delete(brand);
        brandRepository.flush();
    }

    private BrandResponse mapToBrandResponse(Brand brand) {
        return BrandResponse.builder()
                .id(brand.getId())
                .name(brand.getName())
                .slug(brand.getSlug())
                .logo(brand.getLogo())
                .publicId(brand.getPublicId())
                .country(brand.getCountry())
                .description(brand.getDescription())
               .status(brand.getStatus() != null
                                ? brand.getStatus().name()
                                : null
                )
                .build();
    }
}