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
import com.watchstore.product.dto.response.ProductStatsResponse;
import com.watchstore.product.entity.*;
import com.watchstore.product.enums.ProductStatus;
import com.watchstore.product.enums.SpecificationDataType;
import com.watchstore.product.mapper.ProductDetailMapper;
import com.watchstore.product.repository.*;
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
import jakarta.persistence.criteria.*;
import java.math.BigDecimal;

import java.util.*;
import java.util.stream.Collectors;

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
    private final ProductVariantRepository  productVariantRepository;
    // Detail
    @Transactional(readOnly = true)
    public ProductDetailResponse getCustomerProductDetail(String slug) {
        Product product = productRepository.findBySlug(slug)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found"));
        validateVisibility(product);
        return productDetailMapper.toResponse(product);
    }

    // Chi tiết sản phẩm theo ID
    @Transactional(readOnly = true)
    public ProductDetailResponse getProductDetailById(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found"));
        return productDetailMapper.toAdminResponse(product);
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

    // Thống kê sản phẩm theo trạng thái
    @Transactional(readOnly = true)
    public ProductStatsResponse getProductStats() {
        List<Object[]> results = productRepository.countProductsByStatus();
        long active = 0, inactive = 0, draft = 0, outOfStock = 0;
        for (Object[] row : results) {
            ProductStatus status = (ProductStatus) row[0];
            long count = ((Number) row[1]).longValue();
            if (status == null) continue;
            switch (status) {
                case ACTIVE -> active = count;
                case INACTIVE -> inactive = count;
                case DRAFT -> draft = count;
                case OUT_OF_STOCK -> outOfStock = count;
            }
        }

        return new ProductStatsResponse(
                active + inactive + draft + outOfStock,
                active, inactive, draft, outOfStock
        );
    }

    // CREATE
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

        // Tạo các phiên bản và thuộc tính phiên bản.
        List<ProductVariant> createdVariants = new ArrayList<>();

        Set<String> usedCombinationKeys = new HashSet<>();
        Set<String> usedSkus = new HashSet<>();

        for (ProductVariantRequest variantRequest : request.getVariants()) {
            ProductVariant variant = buildVariant(product, variantRequest, attributes);
            String sku = variant.getSku().trim().toUpperCase(Locale.ROOT);
            // Kiểm tra SKU trùng trong request hiện tại
            if (!usedSkus.add(sku)) {
                throw badRequest("Duplicate variant SKU: " + sku);
            }
            // Kiểm tra SKU đã tồn tại trong db
            if (productVariantRepository.existsBySkuIgnoreCase(sku)) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Variant SKU already exists: " + sku
                );
            }
            //Tạo combinationKey từ các thuộc tính thực tế
            String key = variant.getAttributeAssignments().stream()
                    .map(a -> a.getAttribute().getId()
                            + ":" + a.getAttributeValue().getId())
                    .sorted(Comparator.comparingLong(
                            s -> Long.parseLong(s.substring(0, s.indexOf(':')))
                    ))
                    .collect(Collectors.joining("|"));
            // Kiểm tra tổ hợp trùng
            if (!usedCombinationKeys.add(key)) {
                throw badRequest("Duplicate variant combination: " + key);
            }
            variant.setCombinationKey(key);
            product.addVariant(variant);
            createdVariants.add(variant);
        }

        // Tạo thông số kỹ thuật.
        if (request.getSpecifications() != null) {
            Set<Long> usedIds = new HashSet<>();

            for (ProductSpecificationRequest req : request.getSpecifications()) {
                String name = req.getName().trim();

                Specification specification = specificationRepository
                        .findByNameIgnoreCase(name)
                        .orElseGet(() -> specificationRepository.save(
                                Specification.builder()
                                        .name(name)
                                        .unit(req.getUnit())
                                        .dataType(req.getDataType())
                                        .build()
                        ));

                if (!usedIds.add(specification.getId()))
                    throw badRequest("Thông số kỹ thuật bị trùng: " + name);

                validateSpecificationValue(specification, req);

                product.addSpecificationValue(ProductSpecificationValue.builder()
                        .product(product)
                        .specification(specification)
                        .valueText(req.getValueText())
                        .valueNumber(req.getValueNumber())
                        .build());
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
         * Lưu Product và các phiên bản trước để Hibernate sinh ID.
         * Product phải có cascade phù hợp cho variants.
         */
        productRepository.saveAndFlush(product);

        // Tạo ảnh sau khi đã có ID của phiên bản.
        if (request.getImages() != null) {
            for (ProductImageRequest imageRequest : request.getImages()) {

                ProductImage image = ProductImage.builder()
                        .product(product)
                        .url(imageRequest.getUrl())
                        .publicId(imageRequest.getPublicId())
                        .type(imageRequest.getType())
                        .sortOrder(imageRequest.getSortOrder())
                        .build();

                Integer variantIndex = imageRequest.getVariantIndex();

                if (variantIndex != null) {
                    if (variantIndex < 0 || variantIndex >= createdVariants.size()) {
                        throw badRequest("Invalid image variantIndex");
                    }

                    // Không dựa vào thứ tự của Set; cần dùng danh sách
                    // variants từ request để xác định đúng phiên bản.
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

    // UPDATE
    @Transactional
    public ProductDetailResponse updateProduct(Long id, ProductUpdateRequest request) {
        validatePermission(PermissionConstants.PRODUCT_MANAGE, "You do not have permission to update products");

        Product product = productRepository.findById(id)
                .orElseThrow(() -> notFound("Product not found"));

        String slug = request.getSlug().trim();

        if (productRepository.existsBySlugAndIdNot(slug, id)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Product slug already exists");
        }

        Brand brand = brandRepository.findById(request.getBrandId())
                .orElseThrow(() -> notFound("Brand not found"));

        if (brand.getStatus() != BrandStatus.ACTIVE) {
            throw badRequest("Brand is inactive");
        }

        Collection collection = null;
        if (request.getCollectionId() != null) {
            collection = collectionRepository
                    .findById(request.getCollectionId())
                    .orElseThrow(() -> notFound("Collection not found"));

            if (collection.getStatus() != CollectionStatus.ACTIVE) {
                throw badRequest("Collection is inactive");
            }

            if (!collection.getBrand().getId().equals(brand.getId())) {
                throw badRequest("Collection does not belong to selected brand");
            }
        }

        Movement movement = null;
        if (request.getMovementId() != null) {
            movement = movementRepository
                    .findById(request.getMovementId())
                    .orElseThrow(() -> notFound("Movement not found"));
        }

        Set<Category> categories = loadCategories(request.getCategoryIds());

        Set<Attribute> attributes = loadAttributes(request.getVariantAttributeIds());

        product.setName(request.getName().trim());
        product.setSlug(slug);
        product.setBrand(brand);
        product.setCollection(collection);
        product.setMovement(movement);
        product.setGender(request.getGender() == null
                        ? com.watchstore.product.enums.Gender.UNISEX
                        : request.getGender()
        );
        product.setShortDescription(request.getShortDescription());
        product.setDescription(request.getDescription());

        if (request.getStatus() != null) {
            product.setStatus(request.getStatus());
        }

        syncCategories(product, categories);
        syncVariantAttributes(product, attributes);

        List<ProductVariant> orderedVariants = syncVariants(product, request.getVariants(), attributes);

        syncSpecifications(product, request.getSpecifications());
        syncWarranty(product, request.getWarranty());

        // Lưu trước để sinh ID cho Variant mới
        productRepository.saveAndFlush(product);
        // Đồng bộ ảnh theo Variant ID
        syncImages(product, request.getImages(), orderedVariants);

        productRepository.flush();

        return productDetailMapper.toAdminResponse(product);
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
        String sort = request.getSort() == null ? "default" : request.getSort();

        Sort sorting = switch (sort) {
            case "default" -> Sort.by("id").ascending();
            case "newest" -> Sort.by("createdAt").descending()
                    .and(Sort.by("id").descending());
            case "name-asc" -> Sort.by("name").ascending()
                    .and(Sort.by("id").ascending());
            case "price-asc", "price-desc" -> Sort.unsorted();
            default -> Sort.by("id").ascending();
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

//    Hàm đồng bộ dữ liệu cho update
    private void syncCategories(Product product, Set<Category> categories) {
        // Cần cập nhật cả hai phía nếu quan hệ bidirectional.
        product.getCategories().clear();
        categories.forEach(product::addCategory);
    }

    private void syncVariantAttributes(Product product, Set<Attribute> attributes) {
        product.getVariantAttributes().clear();
        product.getVariantAttributes().addAll(attributes);
    }
    private List<ProductVariant> syncVariants(
            Product product,
            List<ProductUpdateRequest.VariantUpdate> requests,
            Set<Attribute> allowedAttributes
    ) {
        Map<Long, ProductVariant> existing =
                product.getVariants().stream()
                        .collect(Collectors.toMap(
                                ProductVariant::getId,
                                v -> v
                        ));

        Set<Long> usedIds = new HashSet<>();
        Set<String> usedSkus = new HashSet<>();
        Set<String> usedKeys = new HashSet<>();

        List<ProductVariant> result = new ArrayList<>();

        for (var req : requests) {
            ProductVariant variant;

            // Tạo combinationKey từ các thuộc tính trong request
            String key = req.getAttributes().stream()
                    .map(a -> a.getAttributeId() + ":" + a.getAttributeValueId())
                    .sorted(Comparator.comparingLong(
                            s -> Long.parseLong(
                                    s.substring(0, s.indexOf(':'))
                            )
                    ))
                    .collect(Collectors.joining("|"));

            if (req.getId() == null) {
                // Variant mới
                variant = buildVariant(product, req, allowedAttributes);

            } else {
                // Variant đã tồn tại
                if (!usedIds.add(req.getId())) {
                    throw badRequest("Duplicate variant ID");
                }

                variant = existing.get(req.getId());

                if (variant == null) {
                    throw badRequest("Variant does not belong to product");
                }

                // Không cho thay đổi tổ hợp thuộc tính nếu đã có lịch sử tồn kho
                String oldKey = variant.getCombinationKey();

                if (!Objects.equals(oldKey, key)) {
                    boolean hasHistory =
                            !variant.getSerialNumbers().isEmpty()
                                    || !variant.getInventoryTransactions().isEmpty()
                                    || (variant.getStockQuantity() != null
                                    && variant.getStockQuantity() > 0)
                                    || (variant.getReservedQuantity() != null
                                    && variant.getReservedQuantity() > 0);

                    if (hasHistory) {
                        throw badRequest(
                                "Cannot change attributes of a variant with inventory history"
                        );
                    }
                }

                // Kiểm tra giá và thuộc tính
                ProductVariant validated =
                        buildVariant(product, req, allowedAttributes);

                variant.setOriginalPrice(validated.getOriginalPrice());
                variant.setSalePrice(validated.getSalePrice());

                // Đồng bộ thuộc tính
                syncAssignments(
                        variant,
                        req.getAttributes(),
                        allowedAttributes
                );
            }

            // Chuẩn hóa SKU
            String sku = req.getSku().trim().toUpperCase(Locale.ROOT);

            if (!usedSkus.add(sku)) {
                throw badRequest("Duplicate SKU: " + sku);
            }

            // Kiểm tra SKU đã tồn tại trong database
            boolean skuExists = variant.getId() == null
                    ? productVariantRepository.existsBySkuIgnoreCase(sku)
                    : productVariantRepository.existsBySkuIgnoreCaseAndIdNot(
                    sku, variant.getId()
            );

            if (skuExists) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Variant SKU already exists: " + sku
                );
            }

            // Kiểm tra tổ hợp thuộc tính trùng trong request
            if (!usedKeys.add(key)) {
                throw badRequest("Duplicate combination: " + key);
            }

            // Cập nhật thông tin Variant
            variant.setSku(sku);
            variant.setCombinationKey(key);

            variant.setStatus(
                    req.getStatus() == null
                            ? ProductStatus.ACTIVE
                            : req.getStatus()
            );

            // Chỉ thêm vào Product nếu là Variant mới
            if (req.getId() == null) {
                product.addVariant(variant);
            }

            result.add(variant);
        }

        // Không cho phép xóa Variant đã tồn tại
        if (!usedIds.containsAll(existing.keySet())) {
            throw badRequest(
                    "Cannot remove existing variants. Set status to INACTIVE instead."
            );
        }

        return result;
    }

    private void syncAssignments(
            ProductVariant variant,
            List<VariantAttributeRequest> requests,
            Set<Attribute> allowedAttributes
    ) {
        if (requests == null) {
            throw badRequest("Variant attributes are required");
        }

        Map<Long, Attribute> allowed = allowedAttributes.stream()
                .collect(Collectors.toMap(Attribute::getId, a -> a));

        Map<Long, AttributeValue> desired = new HashMap<>();

        for (var req : requests) {
            Attribute attribute = allowed.get(req.getAttributeId());

            if (attribute == null) {
                throw badRequest("Attribute is not declared by product");
            }

            AttributeValue value = attributeValueRepository
                    .findById(req.getAttributeValueId())
                    .orElseThrow(() -> notFound("Attribute value not found"));

            if (!value.getAttribute().getId().equals(attribute.getId())) {
                throw badRequest("Attribute value does not belong to attribute");
            }

            if (desired.putIfAbsent(attribute.getId(), value) != null) {
                throw badRequest("Duplicate variant attribute");
            }
        }

        if (desired.size() != allowed.size()) {
            throw badRequest("Every variant must contain all product attributes");
        }

        Iterator<VariantAttributeValue> iterator =
                variant.getAttributeAssignments().iterator();

        while (iterator.hasNext()) {
            VariantAttributeValue assignment = iterator.next();

            AttributeValue expected =
                    desired.get(assignment.getAttribute().getId());

            if (expected == null ||
                    !Objects.equals(
                            assignment.getAttributeValue().getId(),
                            expected.getId()
                    )) {
                iterator.remove();
                assignment.setVariant(null);
            }
        }

        for (var entry : desired.entrySet()) {
            boolean exists = variant.getAttributeAssignments().stream()
                    .anyMatch(a ->
                            a.getAttribute().getId().equals(entry.getKey())
                    );

            if (!exists) {
                variant.addAttributeAssignment(
                        VariantAttributeValue.builder()
                                .attribute(allowed.get(entry.getKey()))
                                .attributeValue(entry.getValue())
                                .build()
                );
            }
        }
    }

    private void syncImages(
            Product product,
            List<ProductUpdateRequest.ImageUpdate> requests,
            List<ProductVariant> orderedVariants
    ) {
        if (requests == null) return;

        Map<Long, ProductImage> existing =
                product.getImages().stream()
                        .collect(Collectors.toMap(
                                ProductImage::getId,
                                image -> image
                        ));

        Set<Long> retainedIds = new HashSet<>();
        int mainCount = 0;

        for (var req : requests) {
            if (req.getUrl() == null || req.getUrl().isBlank()) {
                throw badRequest("Image URL is required");
            }

            ProductImage image;

            if (req.getId() != null) {
                if (!retainedIds.add(req.getId())) {
                    throw badRequest("Duplicate image ID");
                }

                image = existing.get(req.getId());

                if (image == null) {
                    throw badRequest("Image does not belong to product");
                }
            } else {
                image = ProductImage.builder().build();
                product.addImage(image);
            }

            image.setUrl(req.getUrl());
            image.setPublicId(req.getPublicId());
            image.setType(
                    req.getType() == null
                            ? com.watchstore.product.enums.ImageType.DETAIL
                            : req.getType()
            );
            image.setSortOrder(
                    req.getSortOrder() == null ? 0 : req.getSortOrder()
            );

            if (image.getType() ==
                    com.watchstore.product.enums.ImageType.MAIN) {
                mainCount++;
            }

            Integer index = req.getVariantIndex();

            if (index == null) {
                image.assignVariantId(null);
            } else {
                if (index < 0 || index >= orderedVariants.size()) {
                    throw badRequest("Invalid image variantIndex");
                }

                Long variantId = orderedVariants.get(index).getId();

                if (variantId == null) {
                    throw badRequest("Variant ID has not been generated");
                }

                image.assignVariantId(variantId);
            }
        }

        if (mainCount != 1) {
            throw badRequest("Exactly one MAIN image is required");
        }

        for (ProductImage image : new ArrayList<>(product.getImages())) {
            if (image.getId() != null &&
                    !retainedIds.contains(image.getId())) {
                product.removeImage(image);
            }
        }
    }

    private void syncSpecifications(
            Product product,
            List<ProductSpecificationRequest> requests
    ) {
        if (requests == null) return;

        Map<Long, ProductSpecificationValue> existing =
                product.getSpecificationValues().stream()
                        .collect(Collectors.toMap(
                                v -> v.getSpecification().getId(),
                                v -> v
                        ));

        Set<Long> retainedIds = new HashSet<>();

        for (var req : requests) {
            String name = req.getName().trim();

            Specification specification = specificationRepository
                    .findByNameIgnoreCase(name)
                    .orElseGet(() -> specificationRepository.save(
                            Specification.builder()
                                    .name(name)
                                    .unit(req.getUnit())
                                    .dataType(req.getDataType())
                                    .build()
                    ));

            if (!retainedIds.add(specification.getId())) {
                throw badRequest("Duplicate specification: " + name);
            }

            validateSpecificationValue(specification, req);

            ProductSpecificationValue value =
                    existing.get(specification.getId());

            if (value == null) {
                value = ProductSpecificationValue.builder()
                        .specification(specification)
                        .build();

                product.addSpecificationValue(value);
            }

            value.setValueText(req.getValueText());
            value.setValueNumber(req.getValueNumber());
        }

        for (var value :
                new ArrayList<>(product.getSpecificationValues())) {
            if (!retainedIds.contains(
                    value.getSpecification().getId()
            )) {
                product.removeSpecificationValue(value);
            }
        }
    }

    private void syncWarranty(
            Product product,
            ProductWarrantyRequest request
    ) {
        if (request == null) {
//            product.setWarrantyPolicy(null);
            return;
        }

        WarrantyPolicy warranty = product.getWarrantyPolicy();

        if (warranty == null) {
            warranty = WarrantyPolicy.builder().build();
            product.setWarrantyPolicy(warranty);
        }

        warranty.setDuration(request.getDuration());
        warranty.setUnit(request.getUnit());
        warranty.setDescription(request.getDescription());
    }
}
