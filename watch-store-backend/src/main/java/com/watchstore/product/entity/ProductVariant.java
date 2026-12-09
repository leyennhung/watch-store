package com.watchstore.product.entity;

import com.watchstore.inventory.entity.InventoryTransaction;
import com.watchstore.product.enums.ProductStatus;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "product_variants")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProductVariant {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "product_id", nullable = false)
    private Product product;

    @Column(nullable = false, unique = true, length = 100)
    private String sku;

    @Column(name = "combination_key", nullable = false, length = 500)
    private String combinationKey;

    @Column(name = "original_price", nullable = false, precision = 15, scale = 2)
    private BigDecimal originalPrice;

    @Column(name = "sale_price", precision = 15, scale = 2)
    private BigDecimal salePrice;

    @Column(name = "stock_quantity", nullable = false)
    private Integer stockQuantity;

    @Column(name = "reserved_quantity", nullable = false)
    private Integer reservedQuantity;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    @JdbcTypeCode(SqlTypes.VARCHAR)
    private ProductStatus status;

    @Column(name = "min_stock", nullable = false)
    @Builder.Default
    private Integer minStock = 5;

    @Column(name = "location", length = 100)
    private String location;

    @Column(
            name = "average_cost",
            nullable = false,
            precision = 15,
            scale = 2
    )
    @Builder.Default
    private BigDecimal averageCost = BigDecimal.ZERO;

    @Version
    private Long version;

    @OneToMany(mappedBy = "variant", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private Set<VariantAttributeValue> attributeAssignments = new HashSet<>();

    @OneToMany(mappedBy = "variant")
    @Builder.Default
    private Set<SerialNumber> serialNumbers = new HashSet<>();

    @OneToMany(mappedBy = "variant")
    @Builder.Default
    private Set<InventoryTransaction> inventoryTransactions = new HashSet<>();

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
        if (stockQuantity == null) stockQuantity = 0;
        if (reservedQuantity == null) reservedQuantity = 0;
        if (status == null) status = ProductStatus.ACTIVE;
        if (minStock == null) minStock = 5;
        if (averageCost == null) averageCost = BigDecimal.ZERO;
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    public void addAttributeAssignment(
            VariantAttributeValue assignment
    ) {
        attributeAssignments.add(assignment);
        assignment.setVariant(this);
    }

    public void removeAttributeAssignment(
            VariantAttributeValue assignment
    ) {
        attributeAssignments.remove(assignment);
        assignment.setVariant(null);
    }

    // Giá bán thực tế của phiên bản
    @Transient
    public BigDecimal getEffectivePrice() {
        return salePrice != null
                ? salePrice
                : originalPrice;
    }

    // Số lượng sản phẩm có thể bán
    @Transient
    public int getAvailableQuantity() {
        int stock = stockQuantity != null
                ? stockQuantity : 0;

        int reserved = reservedQuantity != null
                ? reservedQuantity : 0;

        return Math.max(stock - reserved, 0);
    }
}
