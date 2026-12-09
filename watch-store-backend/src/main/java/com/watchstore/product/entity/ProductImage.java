package com.watchstore.product.entity;

import com.watchstore.product.enums.ImageType;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

@Entity
@Table(name = "product_images")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProductImage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "product_id", nullable = false)
    private Product product;

    @Setter(AccessLevel.NONE)
    @Column(name = "variant_id")
    private Long variantId;

    @Column(nullable = false, length = 500)
    private String url;

    @Column(name = "public_id", length = 255)
    private String publicId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    @JdbcTypeCode(SqlTypes.VARCHAR)
    private ImageType type;

    @Column(name = "sort_order", nullable = false)
    private Integer sortOrder;

    public void assignVariantId(Long variantId) {
        this.variantId = variantId;
    }

    @PrePersist
    protected void onCreate() {
        if (type == null) {
            type = ImageType.DETAIL;
        }

        if (sortOrder == null) {
            sortOrder = 0;
        }
    }
}