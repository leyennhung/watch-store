package com.watchstore.inventory.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(
        name = "stock_receipt_serials",
        uniqueConstraints = @UniqueConstraint(
                name = "uk_receipt_line_serial",
                columnNames = {"receipt_line_id", "serial_number"}
        )
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class StockReceiptSerial {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "receipt_line_id", nullable = false)
    private StockReceiptLine receiptLine;

    @Column(
            name = "serial_number",
            nullable = false,
            length = 100
    )
    private String serialNumber;
}
