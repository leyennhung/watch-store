package com.watchstore.product.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;

@Entity
@Table(name = "product_specifications")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProductSpecification {

    @Id
    @Column(name = "product_id")
    private Long productId;

    @OneToOne(fetch = FetchType.LAZY)
    @MapsId
    @JoinColumn(name = "product_id")
    private Product product;

    @Column(name = "case_material", length = 100)
    private String caseMaterial;

    @Column(name = "case_diameter_mm", precision = 5, scale = 2)
    private BigDecimal caseDiameterMm;

    @Column(name = "case_thickness_mm", precision = 5, scale = 2)
    private BigDecimal caseThicknessMm;

    @Column(name = "dial_color", length = 50)
    private String dialColor;

    @Column(name = "strap_material", length = 100)
    private String strapMaterial;

    @Column(name = "strap_color", length = 50)
    private String strapColor;

    @Column(length = 100)
    private String crystal;

    @Column(name = "water_resistance", precision = 8, scale = 2)
    private BigDecimal waterResistance;

    @Column(name = "water_resistance_unit", length = 10)
    private String waterResistanceUnit;

    @Column(name = "clasp_type", length = 100)
    private String claspType;
}