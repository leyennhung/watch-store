package com.watchstore.shipping.service;

import com.watchstore.shipping.dto.request.ShipmentReconciliationRequest;
import com.watchstore.shipping.dto.response.ShipmentActionResponse;
import com.watchstore.shipping.enums.ShipmentStatus;
import com.watchstore.shipping.enums.ShipmentOperation;
import com.watchstore.shipping.ghn.exception.GhnLookupException;
import com.watchstore.shipping.ghn.service.GhnShipmentService;
import com.watchstore.security.util.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import java.util.Objects;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional(propagation = Propagation.NEVER)
public class ShipmentReconciliationService {
    private final ShipmentTransactionService transactions;
    private final GhnShipmentService ghn;
    private final ObjectProvider<SandboxGhnGuard> sandboxGuard;

    @PreAuthorize("hasRole('ADMIN')")
    public ShipmentActionResponse resolve(UUID orderId, UUID shipmentId, ShipmentReconciliationRequest request) {
        SandboxGhnGuard guard = sandboxGuard.getIfAvailable();
        if (guard == null) throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Sandbox only");
        guard.validate();
        var context = transactions.prepareSync(orderId, shipmentId);
        if (context.getStatus() != ShipmentStatus.RECONCILIATION_REQUIRED) throw conflict("Shipment does not require reconciliation");
        ghn.validateConfiguration();
        String actor = SecurityUtils.getCurrentUserId();
        String reason = request.getReason().trim();

        // Xác minh mã vận đơn trực tiếp từ Sandbox, không dùng Mock.
        if ("LINK_EXISTING".equals(request.getResolution())) {
            String code = request.getTrackingCode();
            if (code == null || code.isBlank()) throw conflict("Tracking code is required");
            com.watchstore.shipping.ghn.dto.response.GhnOrderDetailResponse detail;
            try {
                detail = ghn.getOrderDetail(code.trim());
            } catch (GhnLookupException e) {
                throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "GHN lookup failed: " + e.getCategory());
            }
            if (!Objects.equals(context.getClientOrderCode(), detail.getClientOrderCode())
                    || !Objects.equals(code.trim(), detail.getOrderCode())) throw conflict("GHN shipment identity mismatch");
            return transactions.applyManualSyncResult(context, detail, reason, actor);
        }

        // Chỉ mở khóa CREATE trong Sandbox sau xác minh độc lập của Admin.
        if ("CONFIRM_NOT_CREATED".equals(request.getResolution())) {
            if (!request.isVerifiedInSandbox() || context.getPendingOperation() != ShipmentOperation.CREATE
                    || (context.getTrackingCode() != null && !context.getTrackingCode().isBlank()))
                throw conflict("Independent Sandbox verification is required");
            try {
                var detail = ghn.getOrderDetailByClientCode(context.getClientOrderCode());
                return transactions.applyManualSyncResult(context, detail, reason, actor);
            } catch (GhnLookupException e) {
                if (!"NOT_FOUND".equals(e.getCategory())) throw conflict("GHN lookup is inconclusive");
                return transactions.confirmNotCreated(context, reason, actor);
            }
        }
        throw conflict("Unsupported reconciliation resolution");
    }

    private ResponseStatusException conflict(String message) {
        return new ResponseStatusException(HttpStatus.CONFLICT, message);
    }
}
