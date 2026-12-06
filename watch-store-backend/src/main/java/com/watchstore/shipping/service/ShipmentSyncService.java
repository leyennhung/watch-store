package com.watchstore.shipping.service;

import com.watchstore.shipping.dto.internal.ShipmentOperationContext;
import com.watchstore.shipping.dto.response.ShipmentActionResponse;
import com.watchstore.shipping.ghn.dto.response.GhnOrderDetailResponse;
import com.watchstore.shipping.ghn.service.GhnShipmentService;
import com.watchstore.shipping.service.mock.GhnShipmentMockService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional(propagation = Propagation.NEVER)
public class ShipmentSyncService {
    private final ShipmentTransactionService shipmentTransactionService;
    private final GhnShipmentService ghnShipmentService;
    private final ObjectProvider<GhnShipmentMockService> mockServiceProvider;

    // Luồng nội bộ dùng chung; không gọi trực tiếp từ API không phân quyền.
    public ShipmentActionResponse sync(UUID orderId, UUID shipmentId) {
        ShipmentOperationContext context = shipmentTransactionService.prepareSync(orderId, shipmentId);
        try {
            return shipmentTransactionService.applySyncResult(context, fetchShipmentDetail(context));
        } catch (RuntimeException e) {
            if (context.getStatus() != com.watchstore.shipping.enums.ShipmentStatus.RECONCILIATION_REQUIRED) {
                if (e instanceof com.watchstore.shipping.ghn.exception.GhnLookupException lookup)
                    throw new org.springframework.web.server.ResponseStatusException(
                            org.springframework.http.HttpStatus.BAD_GATEWAY, "GHN lookup failed: " + lookup.getCategory());
                throw e;
            }
            String category = e instanceof com.watchstore.shipping.ghn.exception.GhnLookupException lookup
                    ? lookup.getCategory() : "SYNC_OR_APPLY_ERROR";
            return shipmentTransactionService.recordSyncFailure(context, category);
        }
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

}
