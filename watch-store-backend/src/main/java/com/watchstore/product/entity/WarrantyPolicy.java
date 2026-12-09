package com.watchstore.product.entity;

import com.watchstore.product.enums.WarrantyUnit;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "warranty_policies")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class WarrantyPolicy {

    @Id
    @Column(name = "product_id")
    private Long productId;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @MapsId
    @JoinColumn(name = "product_id", nullable = false)
    private Product product;

    @Column(nullable = false)
    private Integer duration;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 10)
    private WarrantyUnit unit;

    @Column(columnDefinition = "TEXT")
    private String description;

    @PrePersist
    protected void onCreate() {
        if (unit == null) {
            unit = WarrantyUnit.MONTH;
        }
    }
}