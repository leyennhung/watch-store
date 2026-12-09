package com.watchstore.inventory.entity;

import com.watchstore.product.entity.ProductVariant;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(
        name = "stock_receipt_lines",
        uniqueConstraints = @UniqueConstraint(
                name = "uk_receipt_lines_variant",
                columnNames = {"receipt_id", "variant_id"}
        )
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class StockReceiptLine {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "receipt_id", nullable = false)
    private StockReceipt receipt;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "variant_id", nullable = false)
    private ProductVariant variant;

    @Column(nullable = false)
    private Integer quantity;

    @Column(nullable = false, length = 255)
    private String productName;

    @Column(nullable = false, length = 100)
    private String sku;

    @Column(
            name = "unit_cost",
            precision = 15,
            scale = 2
    )
    private BigDecimal unitCost;

    @OneToMany(
            mappedBy = "receiptLine",
            cascade = CascadeType.ALL,
            orphanRemoval = true
    )
    @OrderBy("id ASC")
    @Builder.Default
    private List<StockReceiptSerial> serials = new ArrayList<>();

    public void addSerial(StockReceiptSerial serial) {
        serials.add(serial);
        serial.setReceiptLine(this);
    }
}
