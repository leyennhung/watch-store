package com.watchstore.product.specification;

import com.watchstore.product.dto.request.ProductFilterRequest;
import com.watchstore.product.entity.Product;
import com.watchstore.product.entity.ProductVariant;
import com.watchstore.product.enums.ProductStatus;
import jakarta.persistence.criteria.*;
import org.springframework.data.jpa.domain.Specification;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

public final class ProductSpecification {

    private ProductSpecification() {}

    // Bộ lọc dành cho khách hàng
    public static Specification<Product> customerFilter(ProductFilterRequest f) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            // Chỉ hiển thị sản phẩm được phép bán
            predicates.add(root.get("status").in(
                    ProductStatus.ACTIVE, ProductStatus.OUT_OF_STOCK
            ));

            addCommonFilters(f, root, query, cb, predicates);
            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }

    // Bộ lọc dành cho trang quản lý
    public static Specification<Product> managementFilter(ProductFilterRequest f) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            addCommonFilters(f, root, query, cb, predicates);

            // Admin được lọc theo tất cả trạng thái sản phẩm
            if (f.getStatus() != null) {
                predicates.add(cb.equal(root.get("status"), f.getStatus()));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }

    // Các điều kiện dùng chung
    private static void addCommonFilters(
            ProductFilterRequest f,
            Root<Product> root,
            CriteriaQuery<?> query,
            CriteriaBuilder cb,
            List<Predicate> predicates
    ) {
        // Tìm kiếm tổng hợp: sản phẩm, thương hiệu, danh mục, bộ máy, bộ sưu tập, SKU
        if (f.getKeyword() != null && !f.getKeyword().isBlank()) {
            String keyword = "%" + f.getKeyword().trim().toLowerCase(Locale.ROOT) + "%";

            // Tìm theo tên sản phẩm
            Predicate productName = cb.like(cb.lower(root.get("name")), keyword);

            // Tìm theo thương hiệu
            Predicate brandName = cb.like(
                    cb.lower(root.get("brand").get("name")), keyword
            );

            // Tìm theo bộ sưu tập
            Predicate collectionName = cb.like(
                    cb.lower(root.get("collection").get("name")), keyword
            );

            // Tìm theo tên bộ máy
            Predicate movementName = cb.like(
                    cb.lower(root.get("movement").get("name")), keyword
            );

            // Tìm theo danh mục
            Subquery<Long> categorySub = query.subquery(Long.class);
            Root<Product> categoryRoot = categorySub.from(Product.class);
            Join<Object, Object> category = categoryRoot.join("categories");

            categorySub.select(categoryRoot.get("id")).where(
                    cb.equal(categoryRoot.get("id"), root.get("id")),
                    cb.like(cb.lower(category.get("name")), keyword)
            );

            // Tìm theo SKU của phiên bản
            Subquery<Long> variantSub = query.subquery(Long.class);
            Root<ProductVariant> variantRoot = variantSub.from(ProductVariant.class);

            variantSub.select(variantRoot.get("id")).where(
                    cb.equal(variantRoot.get("product").get("id"), root.get("id")),
                    cb.like(cb.lower(variantRoot.get("sku")), keyword)
            );

            // Khớp ít nhất một điều kiện
            predicates.add(cb.or(
                    productName,
                    brandName,
                    collectionName,
                    movementName,
                    cb.exists(categorySub),
                    cb.exists(variantSub)
            ));
        }

        // Lọc theo ID sản phẩm
        if (f.getProductId() != null) {
            predicates.add(cb.equal(root.get("id"), f.getProductId()));
        }

        // Lọc theo thương hiệu
        if (f.getBrandId() != null) {
            predicates.add(cb.equal(root.get("brand").get("id"), f.getBrandId()));
        }

        // Lọc theo bộ sưu tập
        if (f.getCollectionId() != null) {
            predicates.add(cb.equal(root.get("collection").get("id"), f.getCollectionId()));
        }

        // Lọc theo danh mục (ManyToMany)
        if (f.getCategoryId() != null) {
            Subquery<Long> sub = query.subquery(Long.class);
            Root<Product> p = sub.from(Product.class);
            Join<Object, Object> category = p.join("categories");

            sub.select(p.get("id")).where(
                    cb.equal(p.get("id"), root.get("id")),
                    cb.equal(category.get("id"), f.getCategoryId())
            );

            predicates.add(cb.exists(sub));
        }

        // Lọc theo loại bộ máy
        if (f.getMovementType() != null && !f.getMovementType().isBlank()) {
            predicates.add(cb.equal(
                    cb.upper(root.get("movement").get("type").as(String.class)),
                    f.getMovementType().trim().toUpperCase(Locale.ROOT)
            ));
        }

        // Chỉ truy vấn variant khi có điều kiện liên quan
        boolean filterVariant = f.getMinPrice() != null
                || f.getMaxPrice() != null
                || Boolean.TRUE.equals(f.getDiscount())
                || Boolean.TRUE.equals(f.getInStock());

        if (filterVariant) {
            predicates.add(hasMatchingVariant(f, root, query, cb));
        }
    }

    // Kiểm tra có ít nhất một variant thỏa mãn tất cả điều kiện
    private static Predicate hasMatchingVariant(
            ProductFilterRequest f,
            Root<Product> root,
            CriteriaQuery<?> query,
            CriteriaBuilder cb
    ) {
        Subquery<Long> sub = query.subquery(Long.class);
        Root<ProductVariant> variant = sub.from(ProductVariant.class);
        List<Predicate> conditions = new ArrayList<>();

        // Variant phải thuộc sản phẩm và đang hoạt động
        conditions.add(cb.equal(variant.get("product").get("id"), root.get("id")));
        conditions.add(cb.equal(variant.get("status"), ProductStatus.ACTIVE));

        // Giá bán thực tế: salePrice nếu có, ngược lại originalPrice
        Expression<BigDecimal> price = cb.<BigDecimal>coalesce()
                .value(variant.get("salePrice"))
                .value(variant.get("originalPrice"));

        if (f.getMinPrice() != null) {
            conditions.add(cb.greaterThanOrEqualTo(price, f.getMinPrice()));
        }

        if (f.getMaxPrice() != null) {
            conditions.add(cb.lessThanOrEqualTo(price, f.getMaxPrice()));
        }

        // Chỉ lấy variant đang giảm giá
        if (Boolean.TRUE.equals(f.getDiscount())) {
            conditions.add(cb.isNotNull(variant.get("salePrice")));
            conditions.add(cb.lessThan(
                    variant.<BigDecimal>get("salePrice"),
                    variant.<BigDecimal>get("originalPrice")
            ));
        }

        // Số lượng khả dụng = tồn kho - số lượng đã đặt
        if (Boolean.TRUE.equals(f.getInStock())) {
            Expression<Integer> stock = cb.coalesce(
                    variant.<Integer>get("stockQuantity"), 0
            );
            Expression<Integer> reserved = cb.coalesce(
                    variant.<Integer>get("reservedQuantity"), 0
            );

            conditions.add(cb.greaterThan(stock, reserved));
        }

        sub.select(variant.get("id"))
                .where(cb.and(conditions.toArray(new Predicate[0])));

        return cb.exists(sub);
    }
}