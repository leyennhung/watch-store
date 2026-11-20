package com.watchstore.product.service;

import com.watchstore.brand.entity.Brand;
import com.watchstore.brand.entity.BrandStatus;
import com.watchstore.brand.repository.BrandRepository;
import com.watchstore.category.entity.Category;
import com.watchstore.category.entity.CategoryStatus;
import com.watchstore.category.repository.CategoryRepository;
import com.watchstore.collection.entity.Collection;
import com.watchstore.collection.entity.CollectionStatus;
import com.watchstore.collection.repository.CollectionRepository;
import com.watchstore.movement.entity.Movement;
import com.watchstore.movement.repository.MovementRepository;
import com.watchstore.product.dto.request.*;
import com.watchstore.product.dto.response.PageResponse;
import com.watchstore.product.dto.response.ProductDetailResponse;
import com.watchstore.product.dto.response.ProductResponse;
import com.watchstore.product.entity.*;
import com.watchstore.product.enums.ProductStatus;
import com.watchstore.product.enums.SpecificationDataType;
import com.watchstore.product.mapper.ProductDetailMapper;
import com.watchstore.product.repository.AttributeRepository;
import com.watchstore.product.repository.AttributeValueRepository;
import com.watchstore.product.repository.ProductRepository;
import com.watchstore.product.repository.SpecificationRepository;
import com.watchstore.security.constant.PermissionConstants;
import com.watchstore.security.util.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import com.watchstore.product.specification.ProductSpecification;
import org.springframework.data.domain.Sort;
import jakarta.persistence.criteria.*;
import java.math.BigDecimal;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ProductService {

    private final ProductRepository productRepository;
    private final ProductDetailMapper productDetailMapper;
    private final BrandRepository brandRepository;
    private final CategoryRepository categoryRepository;
    private final CollectionRepository collectionRepository;
    private final MovementRepository movementRepository;

    private final AttributeRepository attributeRepository;
    private final AttributeValueRepository attributeValueRepository;
    private final SpecificationRepository specificationRepository;

    // Detail
    @Transactional(readOnly = true)
    public ProductDetailResponse getCustomerProductDetail(String slug) {
        Product product = productRepository.findBySlug(slug)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found"));
        validateVisibility(product);
        return productDetailMapper.toResponse(product);
    }

    // Chi tiết sản phẩm theo ID
    public ProductDetailResponse getProductDetailById(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found"));
        return productDetailMapper.toResponse(product);
    }

    // Danh sách sản phẩm dành cho khách hàng
    public PageResponse<ProductResponse> getCustomerProducts(ProductFilterRequest request) {
        validateFilter(request);

        org.springframework.data.jpa.domain.Specification<Product> spec =
                ProductSpecification.customerFilter(request);

        spec = applyPriceSort(spec, request.getSort());

        Page<Product> products = productRepository.findAll(spec, buildPageable(request));
        return buildPageResponse(products);
    }

    // Danh sách sản phẩm dành cho quản lý
    public PageResponse<ProductResponse> getManagementProducts(ProductFilterRequest request) {
        validateFilter(request);

        org.springframework.data.jpa.domain.Specification<Product> spec =
                ProductSpecification.managementFilter(request);

        spec = applyPriceSort(spec, request.getSort());

        Page<Product> products = productRepository.findAll(spec, buildPageable(request));
        return buildPageResponse(products);
    }
    @Transactional
    public ProductDetailResponse createProduct(ProductCreateRequest request) {
//        Kiển tra quyền
        validatePermission(PermissionConstants.PRODUCT_MANAGE, "You do not have permission to create products");
       // Kiểm tra slug đã tồn tại chưa
        if (productRepository.existsBySlug(request.getSlug())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Product slug already exists");
        }
    //Tìm và kiểm tra Brand
        Brand brand = brandRepository.findById(request.getBrandId())
                .orElseThrow(() -> notFound("Brand not found"));
    //Không cho phép tạo sản phẩm thuộc thương hiệu đã ngừng hoạt động.
        if (brand.getStatus() != BrandStatus.ACTIVE) {
            throw badRequest("Brand is inactive");
        }
    //  Tìm và kiểm tra Collection
        Collection collection = null;
        if (request.getCollectionId() != null) {
            collection = collectionRepository.findById(request.getCollectionId())
                    .orElseThrow(() -> notFound("Collection not found"));
            //Collection có đang ACTIVE không
            if (collection.getStatus() != CollectionStatus.ACTIVE) {
                throw badRequest("Collection is inactive");
            }
            //  Collection có thuộc Brand đã chọn không
            if (!collection.getBrand().getId().equals(brand.getId())) {
                throw badRequest("Collection does not belong to the selected brand");
            }
        }
//        Tìm Movement
        Movement movement = null;
        if (request.getMovementId() != null) {
            movement = movementRepository.findById(request.getMovementId())
                    .orElseThrow(() -> notFound("Movement not found"));
        }
        // Tìm và kiểm tra Categories
        Set<Category> categories = loadCategories(request.getCategoryIds());
        // Tìm các Variant Attributes
        Set<Attribute> attributes = loadAttributes(request.getVariantAttributeIds());
        // Khới tạo product
        Product product = Product.builder()
                .name(request.getName().trim())
                .slug(request.getSlug().trim())
                .brand(brand)
                .collection(collection)
                .movement(movement)
                .gender(request.getGender())
                .shortDescription(request.getShortDescription())
                .description(request.getDescription())
                .status(request.getStatus() == null ? ProductStatus.DRAFT : request.getStatus())
                .build();
        //Gắn Categories và Attributes vào Product
        categories.forEach(product::addCategory);
        attributes.forEach(product.getVariantAttributes()::add);

        // Tạo các biến thể và thuộc tính biến thể.
        List<ProductVariant> createdVariants = new ArrayList<>();

        for (ProductVariantRequest variantRequest : request.getVariants()) {
            ProductVariant variant = buildVariant(product, variantRequest, attributes);

            product.addVariant(variant);
            createdVariants.add(variant);
        }

        // Tạo thông số kỹ thuật.
        Set<Long> usedSpecificationIds = new HashSet<>();
        if (request.getSpecifications() != null) {
            for (ProductSpecificationRequest specRequest : request.getSpecifications()) {
                if (!usedSpecificationIds.add(specRequest.getSpecificationId())) {
                    throw badRequest("Duplicate specification ID");
                }

                Specification specification = specificationRepository.findById(
                        specRequest.getSpecificationId()).orElseThrow(() -> notFound("Specification not found"));

                validateSpecificationValue(specification, specRequest);

                ProductSpecificationValue value =
                        ProductSpecificationValue.builder()
                                .product(product)
                                .specification(specification)
                                .valueText(specRequest.getValueText())
                                .valueNumber(specRequest.getValueNumber())
                                .build();

                product.addSpecificationValue(value);
            }
        }

        // Tạo chính sách bảo hành.
        if (request.getWarranty() != null) {
            ProductWarrantyRequest warrantyRequest = request.getWarranty();

            WarrantyPolicy warranty = WarrantyPolicy.builder()
                    .product(product)
                    .duration(warrantyRequest.getDuration())
                    .unit(warrantyRequest.getUnit())
                    .description(warrantyRequest.getDescription())
                    .build();

            product.setWarrantyPolicy(warranty);
        }

        /*
         * Lưu Product và các biến thể trước để Hibernate sinh ID.
         * Product phải có cascade phù hợp cho variants.
         */
        productRepository.saveAndFlush(product);

        // Tạo ảnh sau khi đã có ID của biến thể.
        if (request.getImages() != null) {
            for (ProductImageRequest imageRequest : request.getImages()) {

                ProductImage image = ProductImage.builder()
                        .product(product)
                        .url(imageRequest.getUrl())
                        .type(imageRequest.getType())
                        .sortOrder(imageRequest.getSortOrder())
                        .build();

                Integer variantIndex = imageRequest.getVariantIndex();

                if (variantIndex != null) {
                    if (variantIndex < 0 || variantIndex >= createdVariants.size()) {
                        throw badRequest("Invalid image variantIndex");
                    }

                    // Không dựa vào thứ tự của Set; cần dùng danh sách
                    // variants từ request để xác định đúng biến thể.
                    ProductVariant targetVariant = createdVariants.get(variantIndex);

                    if (targetVariant.getId() == null) {
                        throw new IllegalStateException(
                                "Variant ID has not been generated"
                        );
                    }

                    image.assignVariantId(targetVariant.getId());
                }

                product.addImage(image);
            }
        }

        productRepository.flush();

        return productDetailMapper.toResponse(product);
    }

    // DELETE
    @Transactional
    public void deleteProduct(Long id) {
        validatePermission(PermissionConstants.PRODUCT_MANAGE, "You do not have permission to delete products");

        Product product = productRepository.findById(id)
                .orElseThrow(() -> notFound("Product not found"));

        if (product.getStatus() == ProductStatus.INACTIVE) {
            throw badRequest("Product is already inactive");
        }
        product.setStatus(ProductStatus.INACTIVE);
        productRepository.save(product);
    }


    // Helper
    private void validateVisibility(Product product) {
        boolean canViewAll = SecurityUtils.isAdmin()
                || SecurityUtils.hasAnyPermission(
                PermissionConstants.PRODUCT_READ,
                PermissionConstants.PRODUCT_MANAGE
        );

        if (canViewAll) {return;}

        if (product.getStatus() != ProductStatus.ACTIVE && product.getStatus() != ProductStatus.OUT_OF_STOCK) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found");
        }
    }

//     Quyền CRUD
    private void validatePermission(String permission, String message) {
        if (!SecurityUtils.isAdmin() && !SecurityUtils.hasPermission(permission)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    message
            );
        }
    }

    private ProductVariant buildVariant(
            Product product,
            ProductVariantRequest request,
            Set<Attribute> allowedAttributes
    ) {
        if (request.getOriginalPrice() == null
                || request.getOriginalPrice().signum() < 0) {
            throw badRequest("Original price must be greater than or equal to 0");
        }

        if (request.getSalePrice() != null) {
            if (request.getSalePrice().signum() < 0) {
                throw badRequest("Sale price must be greater than or equal to 0");
            }

            if (request.getSalePrice().compareTo(request.getOriginalPrice()) > 0) {
                throw badRequest("Sale price cannot exceed original price");
            }
        }

        ProductVariant variant = ProductVariant.builder()
                .product(product)
                .sku(request.getSku().trim())
                .combinationKey(request.getCombinationKey())
                .originalPrice(request.getOriginalPrice())
                .salePrice(request.getSalePrice())
                .stockQuantity(0)
                .reservedQuantity(0)
                .status(request.getStatus() == null ? ProductStatus.ACTIVE : request.getStatus())
                .build();

        Set<Long> usedAttributeIds = new HashSet<>();

        for (VariantAttributeRequest attributeRequest
                : request.getAttributes()) {

            if (!usedAttributeIds.add(attributeRequest.getAttributeId())) {
                throw badRequest("Duplicate attribute in variant");
            }

            Attribute attribute = allowedAttributes.stream()
                    .filter(a -> a.getId().equals(
                            attributeRequest.getAttributeId()))
                    .findFirst()
                    .orElseThrow(() -> badRequest(
                            "Variant attribute is not declared by product"
                    ));

            AttributeValue attributeValue =
                    attributeValueRepository.findById(
                            attributeRequest.getAttributeValueId()
                    ).orElseThrow(() -> notFound("Attribute value not found"));

            if (!attributeValue.getAttribute().getId()
                    .equals(attribute.getId())) {
                throw badRequest(
                        "Attribute value does not belong to attribute"
                );
            }
            VariantAttributeValue assignment =
                    VariantAttributeValue.builder()
                            .variant(variant)
                            .attribute(attribute)
                            .attributeValue(attributeValue)
                            .build();

            variant.addAttributeAssignment(assignment);
        }
        if (usedAttributeIds.size() != allowedAttributes.size()) {
            throw badRequest(
                    "Every product variant must contain all variant attributes"
            );
        }
        return variant;
    }

    private Set<Category> loadCategories(List<Long> ids) {
        Set<Long> uniqueIds = new HashSet<>(ids);

        if (uniqueIds.size() != ids.size()) {
            throw badRequest("Duplicate category IDs");
        }

        List<Category> found = categoryRepository.findAllById(uniqueIds);
        if (found.size() != uniqueIds.size()) {
            throw notFound("One or more categories were not found");
        }
        if (found.stream().anyMatch(
                c -> c.getStatus() != CategoryStatus.ACTIVE)) {
            throw badRequest("All selected categories must be active");
        }
        //Chuyển kết quả thành Set<Category>.
        return new HashSet<>(found);
    }

    private Set<Attribute> loadAttributes(List<Long> ids) {
        Set<Long> uniqueIds = new HashSet<>(ids);
        if (uniqueIds.size() != ids.size()) {
            throw badRequest("Duplicate variant attribute IDs");
        }
        List<Attribute> found = attributeRepository.findAllById(uniqueIds);

        if (found.size() != uniqueIds.size()) {
            throw notFound("One or more attributes were not found");
        }
        return new HashSet<>(found);
    }

    private void validateSpecificationValue(
            Specification specification,
            ProductSpecificationRequest request
    ) {
        if (specification.getDataType() == null) {
            throw badRequest("Specification data type is not configured");
        }

        if (specification.getDataType() == SpecificationDataType.TEXT) {
            if (request.getValueText() == null
                    || request.getValueText().isBlank()
                    || request.getValueNumber() != null) {
                throw badRequest(
                        "TEXT specification requires valueText only"
                );
            }
        } else if (specification.getDataType() == SpecificationDataType.NUMBER) {
            if (request.getValueNumber() == null
                    || request.getValueText() != null) {
                throw badRequest(
                        "NUMBER specification requires valueNumber only"
                );
            }
        }
    }

    private ResponseStatusException notFound(String message) {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, message);
    }

    private ResponseStatusException badRequest(String message) {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, message);
    }

    // Phân trang và sắp xếp
    private Pageable buildPageable(ProductFilterRequest request) {
        String sort = request.getSort() == null ? "newest" : request.getSort();

        Sort sorting = switch (sort) {
            case "name-asc" -> Sort.by("name").ascending().and(Sort.by("id").ascending());
            case "price-asc", "price-desc" -> Sort.unsorted();
            default -> Sort.by("createdAt").descending().and(Sort.by("id").descending());
        };

        return PageRequest.of(request.getPage(), request.getSize(), sorting);
    }

    /**
     * Chuyển Page<Product> sang PageResponse<ProductResponse>.
     */
    private PageResponse<ProductResponse> buildPageResponse(
            Page<Product> products
    ) {
        return PageResponse.<ProductResponse>builder()
                .data(
                        products.map(
                                productDetailMapper::mapToProductResponse
                        ).getContent()
                )
                .page(products.getNumber())
                .size(products.getSize())
                .totalElements(products.getTotalElements())
                .build();
    }
    // Sắp xếp theo giá thấp nhất của các variant đang hoạt động
    private org.springframework.data.jpa.domain.Specification<Product> applyPriceSort(
            org.springframework.data.jpa.domain.Specification<Product> spec,
            String sort
    ) {
        if (!"price-asc".equals(sort) && !"price-desc".equals(sort)) return spec;

        return (root, query, cb) -> {
            Predicate predicate = spec.toPredicate(root, query, cb);

            // Không áp dụng ORDER BY vào truy vấn COUNT của phân trang
            if (!Long.class.equals(query.getResultType())) {
                Subquery<BigDecimal> sub = query.subquery(BigDecimal.class);
                Root<ProductVariant> variant = sub.from(ProductVariant.class);

                Expression<BigDecimal> price = cb.<BigDecimal>coalesce()
                        .value(variant.get("salePrice"))
                        .value(variant.get("originalPrice"));

                sub.select(cb.min(price)).where(
                        cb.equal(variant.get("product").get("id"), root.get("id")),
                        cb.equal(variant.get("status"), ProductStatus.ACTIVE)
                );

                // Đưa sản phẩm không có giá xuống cuối danh sách
                Expression<Integer> noPrice = cb.<Integer>selectCase()
                        .when(cb.isNull(sub), 1)
                        .otherwise(0);

                query.orderBy(
                        cb.asc(noPrice),
                        "price-asc".equals(sort) ? cb.asc(sub) : cb.desc(sub),
                        cb.desc(root.get("id"))
                );
            }

            return predicate;
        };
    }

    // Kiểm tra khoảng giá và giá trị sắp xếp
    private void validateFilter(ProductFilterRequest request) {
        if (request.getMinPrice() != null && request.getMaxPrice() != null
                && request.getMinPrice().compareTo(request.getMaxPrice()) > 0) {
            throw badRequest("minPrice cannot be greater than maxPrice");
        }

        String sort = request.getSort();
        if (sort != null && !List.of(
                "default", "newest", "price-asc", "price-desc", "name-asc"
        ).contains(sort)) {
            throw badRequest("Invalid product sort");
        }
    }
}
