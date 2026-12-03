package com.watchstore.shipping.service;

import com.watchstore.shipping.dto.internal.ShipmentCreateContext;
import com.watchstore.shipping.dto.internal.ShipmentOperationContext;
import com.watchstore.shipping.dto.request.ShipmentCreateRequest;
import com.watchstore.shipping.dto.response.ShipmentActionResponse;
import com.watchstore.shipping.enums.ShipmentOperation;
import com.watchstore.shipping.ghn.dto.response.GhnCreateOrderResponse;
import com.watchstore.shipping.ghn.dto.response.GhnOrderDetailResponse;
import com.watchstore.shipping.ghn.dto.response.GhnCancelOrderResponse;
import com.watchstore.shipping.ghn.exception.GhnOperationException;
import com.watchstore.shipping.ghn.service.GhnShipmentService;
import com.watchstore.shipping.service.mock.GhnShipmentMockService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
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
    private final ObjectProvider<GhnShipmentMockService> mockServiceProvider;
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
            log.warn("GHN create outcome unknown: shipmentId={}",
                    context.getShipmentId());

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

    // Đồng bộ trạng thái vận đơn từ GHN.
//    @PreAuthorize(CAN_MANAGE)
//    public ShipmentActionResponse syncShipment(UUID orderId, UUID shipmentId) {
//
//        // 1. Kiểm tra cấu hình GHN.
//        ghnShipmentService.validateConfiguration();
//
//        // 2. Chuẩn bị thông tin đồng bộ trong transaction ngắn.
//        ShipmentOperationContext context =
//                shipmentTransactionService.prepareSync(orderId, shipmentId);
//
//        // 3. Gọi GHN bên ngoài database transaction.
//        GhnOrderDetailResponse response =
//                context.getTrackingCode() != null && !context.getTrackingCode().isBlank()
//                        ? ghnShipmentService.getOrderDetail(context.getTrackingCode())
//                        : ghnShipmentService.getOrderDetailByClientCode(context.getClientOrderCode());
//
//        // 4. Đồng bộ Shipment, Order và Inventory trong cùng transaction.
//        return shipmentTransactionService.applySyncResult(context, response);
//    }

    // Đồng bộ vận đơn và xử lý nghiệp vụ bàn giao, xuất kho.
    @PreAuthorize(CAN_MANAGE)
    public ShipmentActionResponse syncShipment(UUID orderId, UUID shipmentId) {

        // 1. Chuẩn bị thông tin đồng bộ trong transaction ngắn.
        ShipmentOperationContext context =
                shipmentTransactionService.prepareSync(orderId, shipmentId);

        // 2. Lấy thông tin vận đơn từ GHN thật hoặc Mock trong môi trường test.
        GhnOrderDetailResponse response = fetchShipmentDetail(context);

        // 3. Đồng bộ Shipment, Order, Serial và Inventory trong cùng transaction.
        return shipmentTransactionService.applySyncResult(context, response);
    }

    // Lấy thông tin vận đơn từ GHN, ưu tiên Mock nếu được cấu hình.
    private GhnOrderDetailResponse fetchShipmentDetail(ShipmentOperationContext context) {
        String trackingCode = context.getTrackingCode();
        String clientOrderCode = context.getClientOrderCode();

        // 1. Kiểm tra vận đơn có thuộc phạm vi kiểm thử Mock hay không.
        GhnShipmentMockService mock = mockServiceProvider.getIfAvailable();

        if (mock != null && mock.supports(trackingCode)) {
            return mock.getDetail(trackingCode, clientOrderCode);
        }

        // 2. Kiểm tra cấu hình trước khi gọi API GHN thật.
        ghnShipmentService.validateConfiguration();

        // 3. Ưu tiên truy vấn theo mã vận đơn GHN.
        if (trackingCode != null && !trackingCode.isBlank()) {
            return ghnShipmentService.getOrderDetail(trackingCode);
        }

        // 4. Truy vấn theo mã nội bộ khi chưa xác định được mã vận đơn GHN.
        return ghnShipmentService.getOrderDetailByClientCode(clientOrderCode);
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

    // Lấy dữ liệu Mock của vận đơn nếu môi trường kiểm thử cho phép.
    private Optional<GhnOrderDetailResponse> getMockDetail(
            String trackingCode, String clientOrderCode) {

        GhnShipmentMockService mock = mockServiceProvider.getIfAvailable();

        if (mock == null || !mock.supports(trackingCode)) {
            return Optional.empty();
        }

        return Optional.of(mock.getDetail(trackingCode, clientOrderCode));
    }

}