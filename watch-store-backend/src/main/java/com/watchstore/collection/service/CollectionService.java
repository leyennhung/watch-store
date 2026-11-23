package com.watchstore.collection.service;

import com.watchstore.brand.entity.Brand;
import com.watchstore.brand.repository.BrandRepository;

import com.watchstore.collection.dto.request.CollectionRequest;
import com.watchstore.collection.dto.response.CollectionResponse;
import com.watchstore.collection.entity.Collection;
import com.watchstore.collection.entity.CollectionStatus;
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
public class CollectionService {

    private final CollectionRepository collectionRepository;
    private final BrandRepository brandRepository;
    private final ProductRepository productRepository;

    // 1. Danh sách collection ACTIVE - Customer
    public List<CollectionResponse> getActiveCollections() {
        return collectionRepository
                .findByStatus(CollectionStatus.ACTIVE)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // 2. Tất cả collection - Admin
    public List<CollectionResponse> getAll() {
        return collectionRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // 3. Chi tiết collection theo ID
    public CollectionResponse getById(Long id) {
        Collection collection = collectionRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy bộ sưu tập ID: " + id));

        return toResponse(collection);
    }

    // 4. Create collection
    @Transactional
    public CollectionResponse create(CollectionRequest request) {
        // Kiểm tra slug
        if (collectionRepository.existsBySlug(request.getSlug())) {
            throw new IllegalArgumentException("Slug bộ sưu tập đã tồn tại");
        }
        // Kiểm tra brand
        Brand brand = brandRepository.findById(request.getBrandId())
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy thương hiệu ID: " + request.getBrandId()));
        Collection collection = Collection.builder()
                .brand(brand)
                .name(request.getName())
                .slug(request.getSlug())
                .description(request.getDescription())
                .image(request.getImage())
                .publicId(request.getPublicId())
                .status(
                        request.getStatus() != null
                                ? request.getStatus()
                                : CollectionStatus.ACTIVE
                )
                .build();
        Collection saved = collectionRepository.save(collection);
        return toResponse(saved);
    }

    // 5. update collection
    @Transactional
    public CollectionResponse update(Long id, CollectionRequest request) {
        Collection collection = collectionRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy bộ sưu tập ID: " + id));

        // Kiểm tra slug trùng với collection khác
        if (collectionRepository.existsBySlugAndIdNot(
                request.getSlug(), id)) {
            throw new IllegalArgumentException("Slug bộ sưu tập đã tồn tại");
        }

        // Kiểm tra brand
        Brand brand = brandRepository.findById(request.getBrandId())
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy thương hiệu ID: " + request.getBrandId()));

        collection.setBrand(brand);
        collection.setName(request.getName());
        collection.setSlug(request.getSlug());
        collection.setDescription(request.getDescription());
        collection.setImage(request.getImage());
        collection.setPublicId(request.getPublicId());
        if (request.getStatus() != null) {
            collection.setStatus(request.getStatus());
        }
        Collection updated = collectionRepository.save(collection);
        return toResponse(updated);
    }

    // 6. Xóa collection
    @Transactional
    public void delete(Long id) {
        Collection collection = collectionRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Không tìm thấy bộ sưu tập ID: " + id
                ));

        // Không cho xóa nếu bộ sưu tập đang có sản phẩm
        if (productRepository.existsByCollection_Id(id)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Không thể xóa bộ sưu tập vì đang có sản phẩm sử dụng."
            );
        }

        // Xóa vĩnh viễn
        collectionRepository.delete(collection);
    }

    // Mapping Entity -> Response
    private CollectionResponse toResponse(Collection collection) {
        return CollectionResponse.builder()
                .id(collection.getId())
                .brandId(collection.getBrand().getId())
                .brandName(collection.getBrand().getName())
                .name(collection.getName())
                .slug(collection.getSlug())
                .description(collection.getDescription())
                .image(collection.getImage())
                .publicId(collection.getPublicId())
                .status(
                        collection.getStatus() != null
                                ? collection.getStatus().name()
                                : null
                )
                .createdAt(collection.getCreatedAt())
                .updatedAt(collection.getUpdatedAt())
                .build();
    }
}