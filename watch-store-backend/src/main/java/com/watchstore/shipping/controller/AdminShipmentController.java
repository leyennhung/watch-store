package com.watchstore.shipping.controller;

import com.watchstore.shipping.dto.request.ShipmentCreateRequest;
import com.watchstore.shipping.dto.response.ShipmentActionResponse;
import com.watchstore.shipping.service.ShipmentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/mgmt/orders/{orderId}/shipments")
public class AdminShipmentController {

    private static final String CAN_MANAGE =
            "hasRole('ADMIN') or (hasRole('STAFF') and hasAuthority('ORDER_MANAGE'))";

    private static final String CAN_READ =
            "hasRole('ADMIN') or (hasRole('STAFF') and " +
                    "hasAnyAuthority('ORDER_READ', 'ORDER_MANAGE'))";

    private final ShipmentService shipmentService;
    private final com.watchstore.shipping.service.ShipmentReconciliationService reconciliationService;

    @PostMapping("/{shipmentId}/reconciliation/resolve")
    @PreAuthorize("hasRole('ADMIN')")
    public ShipmentActionResponse resolveReconciliation(@PathVariable UUID orderId,
                                                        @PathVariable UUID shipmentId,
                                                        @Valid @RequestBody com.watchstore.shipping.dto.request.ShipmentReconciliationRequest request) {
        return reconciliationService.resolve(orderId, shipmentId, request);
    }

    // Tạo vận đơn GHN.
    @PostMapping
    @PreAuthorize(CAN_MANAGE)
    public ShipmentActionResponse createShipment(
            @PathVariable UUID orderId,
            @Valid @RequestBody ShipmentCreateRequest request) {

        return shipmentService.createShipment(orderId, request);
    }

    // Lấy danh sách vận đơn của đơn hàng.
    @GetMapping
    @PreAuthorize(CAN_READ)
    public List<ShipmentActionResponse> getShipments(
            @PathVariable UUID orderId) {

        return shipmentService.getShipments(orderId);
    }

    // Lấy chi tiết vận đơn.
    @GetMapping("/{shipmentId}")
    @PreAuthorize(CAN_READ)
    public ShipmentActionResponse getShipment(
            @PathVariable UUID orderId,
            @PathVariable UUID shipmentId) {

        return shipmentService.getShipment(orderId, shipmentId);
    }

    // Đồng bộ và đối soát trạng thái vận đơn từ GHN.
    @PostMapping("/{shipmentId}/sync")
    @PreAuthorize(CAN_MANAGE)
    public ShipmentActionResponse syncShipment(
            @PathVariable UUID orderId,
            @PathVariable UUID shipmentId) {

        return shipmentService.syncShipment(orderId, shipmentId);
    }

    // Yêu cầu hủy vận đơn GHN.
    @PostMapping("/{shipmentId}/cancel")
    @PreAuthorize(CAN_MANAGE)
    public ShipmentActionResponse cancelShipment(
            @PathVariable UUID orderId,
            @PathVariable UUID shipmentId) {

        return shipmentService.cancelShipment(orderId, shipmentId);
    }
}