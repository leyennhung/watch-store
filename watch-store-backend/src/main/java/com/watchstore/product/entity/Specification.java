package com.watchstore.product.entity;

import com.watchstore.product.entity.ProductSpecificationValue;
import com.watchstore.product.enums.SpecificationDataType;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "specifications")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Specification {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(name = "data_type", nullable = false, length = 10)
    @JdbcTypeCode(SqlTypes.VARCHAR)
    private SpecificationDataType dataType;

    @Column(length = 30)
    private String unit;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @OneToMany(
            mappedBy = "specification",
            cascade = CascadeType.ALL,
            orphanRemoval = true
    )
    @Builder.Default
    private Set<ProductSpecificationValue> productValues = new HashSet<>();

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();

        if (dataType == null) {
            dataType = SpecificationDataType.TEXT;
        }
    }
    public void addProductValue(ProductSpecificationValue value) {
        productValues.add(value);
        value.setSpecification(this);
    }

    public void removeProductValue(ProductSpecificationValue value) {
        productValues.remove(value);
        value.setSpecification(null);
    }
}