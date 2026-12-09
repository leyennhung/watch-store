package com.watchstore.order.entity;

import com.watchstore.order.enums.OrderReturnRequestStatus;
import com.watchstore.shipping.enums.ShipmentStatus;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "order_return_requests")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OrderReturnRequest {

    @Id
    @JdbcTypeCode(SqlTypes.CHAR)
    @Column(name = "order_id", length = 36, nullable = false)
    private UUID orderId;

    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(nullable = false, length = 20)
    private OrderReturnRequestStatus status;

    @Column(nullable = false, length = 255)
    private String reason;

    @Column(name = "review_note", length = 255)
    private String reviewNote;

    @JdbcTypeCode(SqlTypes.CHAR)
    @Column(name = "reviewed_by", length = 36)
    private UUID reviewedBy;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    @Column(name = "reviewed_at")
    private LocalDateTime reviewedAt;

    @Column(name = "received_at")
    private LocalDateTime receivedAt;

    @Column(name = "pickup_address", length = 500)
    private String pickupAddress;

    @Column(name = "return_client_code", length = 50, unique = true)
    private String returnClientCode;

    @Column(name = "return_tracking_code", length = 50, unique = true)
    private String returnTrackingCode;

    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(name = "return_shipping_status", length = 30)
    private ShipmentStatus returnShippingStatus;

    @Column(name = "return_submitted_at")
    private LocalDateTime returnSubmittedAt;
}
