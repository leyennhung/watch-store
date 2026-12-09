package com.watchstore.shipping.service;

import com.watchstore.shipping.dto.internal.ShipmentCreateContext;
import com.watchstore.shipping.dto.internal.ShipmentOperationContext;
import com.watchstore.shipping.dto.request.ShipmentCreateRequest;
import com.watchstore.shipping.dto.response.ShipmentActionResponse;
import com.watchstore.shipping.enums.ShipmentOperation;
import com.watchstore.shipping.ghn.dto.response.GhnCreateOrderResponse;
import com.watchstore.shipping.ghn.dto.response.GhnCancelOrderResponse;
import com.watchstore.shipping.ghn.exception.GhnOperationException;
import com.watchstore.shipping.ghn.service.GhnShipmentService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(propagation = Propagation.NEVER)
public class ShipmentService {

    private static final String CAN_MANAGE =
            "hasRole('ADMIN') or (hasRole('STAFF') and hasAuthority('ORDER_MANAGE'))";

    private static final String CAN_READ =
            "hasRole('ADMIN') or (hasRole('STAFF') and " +
                    "hasAnyAuthority('ORDER_READ', 'ORDER_MANAGE'))";

    private final ShipmentTransactionService shipmentTransactionService;
    private final GhnShipmentService ghnShipmentService;
    private final ShipmentSyncService shipmentSyncService;
    // ==================== CREATE SHIPMENT ====================

    // Tạo vận đơn GHN cho đơn hàng đã xác nhận.
    @PreAuthorize(CAN_MANAGE)
    public ShipmentActionResponse createShipment(
            UUID orderId, ShipmentCreateRequest request) {

        // 1. Kiểm tra cấu hình GHN trước khi tạo dữ liệu nội bộ.
        ghnShipmentService.validateConfiguration();

        // 2. Chuẩn bị và commit yêu cầu tạo vận đơn.
        ShipmentCreateContext context =
                shipmentTransactionService.prepareCreate(orderId, request);

        GhnCreateOrderResponse response;

        // 3. Gọi GHN ngoài transaction.
        try {
            response = ghnShipmentService.createOrder(context.getRequest());

        } catch (GhnOperationException e) {
            log.warn("GHN create outcome unknown: shipmentId={}, category={}",
                    context.getShipmentId(), e.getMessage());

            return shipmentTransactionService.markReconciliationRequired(
                    orderId, context.getShipmentId(),
                    ShipmentOperation.CREATE,
                    "GHN creation result requires reconciliation");
        }

        // 4. Lưu kết quả tạo vận đơn.
        try {
            return shipmentTransactionService.completeCreate(
                    orderId, context.getShipmentId(), response);

        } catch (RuntimeException e) {
            log.error("Could not finalize shipment creation: shipmentId={}",
                    context.getShipmentId(), e);

            return shipmentTransactionService.markReconciliationRequired(
                    orderId, context.getShipmentId(),
                    ShipmentOperation.CREATE,
                    "Could not finalize GHN creation result");
        }
    }

    // ==================== CANCEL SHIPMENT ====================

    // Hủy vận đơn trước khi GHN lấy hàng.
    @PreAuthorize(CAN_MANAGE)
    public ShipmentActionResponse cancelShipment(
            UUID orderId, UUID shipmentId) {

        ghnShipmentService.validateConfiguration();

        // 1. Kiểm tra và lưu yêu cầu hủy.
        ShipmentOperationContext context =
                shipmentTransactionService.prepareCancel(orderId, shipmentId);

        GhnCancelOrderResponse response;

        // 2. Gọi API hủy vận đơn GHN.
        try {
            response = ghnShipmentService.cancelOrder(context.getTrackingCode());

        } catch (GhnOperationException e) {
            log.warn("GHN cancel outcome unknown: shipmentId={}", shipmentId);

            return shipmentTransactionService.markReconciliationRequired(
                    orderId, shipmentId, ShipmentOperation.CANCEL,
                    "GHN cancellation result requires reconciliation");
        }

        // 3. Lưu kết quả hủy đã được xác nhận.
        try {
            return shipmentTransactionService.completeCancel(
                    orderId, shipmentId, response);

        } catch (RuntimeException e) {
            log.error("Could not finalize shipment cancellation: shipmentId={}",
                    shipmentId, e);

            return shipmentTransactionService.markReconciliationRequired(
                    orderId, shipmentId, ShipmentOperation.CANCEL,
                    "Could not finalize GHN cancellation result");
        }
    }

    // ==================== SYNC SHIPMENT ====================

    // Đồng bộ vận đơn và xử lý nghiệp vụ bàn giao, xuất kho.
    @PreAuthorize(CAN_MANAGE)
    public ShipmentActionResponse syncShipment(UUID orderId, UUID shipmentId) {

        return shipmentSyncService.sync(orderId, shipmentId);
    }

    // ==================== QUERY SHIPMENT ====================

    // Lấy chi tiết vận đơn nội bộ.
    @PreAuthorize(CAN_READ)
    public ShipmentActionResponse getShipment(
            UUID orderId, UUID shipmentId) {
        return shipmentTransactionService.getShipment(orderId, shipmentId);
    }

    // Lấy toàn bộ vận đơn của đơn hàng.
    @PreAuthorize(CAN_READ)
    public List<ShipmentActionResponse> getShipments(UUID orderId) {
        return shipmentTransactionService.getShipments(orderId);
    }

}
