package com.watchstore.shipping.mapper;

import com.watchstore.shipping.dto.response.ShipmentActionResponse;
import com.watchstore.shipping.entity.Shipment;
import com.watchstore.shipping.enums.ShipmentStatus;
import org.springframework.stereotype.Component;

@Component
public class ShipmentMapper {

    // Mapping kết quả thao tác vận đơn.
    public ShipmentActionResponse toActionResponse(Shipment shipment) {
        return ShipmentActionResponse.builder()
                .shipmentId(shipment.getId())
                .orderId(shipment.getOrder().getId())
                .provider(shipment.getProvider())
                .status(shipment.getStatus())
                .trackingCode(shipment.getTrackingCode())
                .clientOrderCode(shipment.getClientOrderCode())
                .providerStatus(shipment.getProviderStatus())
                .serviceId(shipment.getServiceId())
                .serviceTypeId(shipment.getServiceTypeId())
                .shippingFee(shipment.getShippingFee())
                .codAmount(shipment.getCodAmount())
                .insuranceValue(shipment.getInsuranceValue())
                .weight(shipment.getWeight())
                .length(shipment.getLength())
                .width(shipment.getWidth())
                .height(shipment.getHeight())
                .reconciliationRequired(
                        shipment.getStatus() == ShipmentStatus.RECONCILIATION_REQUIRED)
                .consecutiveNotFound(shipment.getConsecutiveNotFound())
                .reconciliationAttempts(shipment.getReconciliationAttempts())
                .lastReconciliationAt(shipment.getLastReconciliationAt())
                .nextReconciliationAt(shipment.getNextReconciliationAt())
                .lastReconciliationError(shipment.getLastReconciliationError())
                .manualReviewRequired(shipment.isManualReviewRequired())
                .reconciliationNote(shipment.getReconciliationNote())
                .reconciliationResolvedBy(shipment.getReconciliationResolvedBy())
                .reconciliationResolvedAt(shipment.getReconciliationResolvedAt())
                .pendingOperation(shipment.getPendingOperation())
                .operationStartedAt(shipment.getOperationStartedAt())
                .failureReason(shipment.getFailureReason())
                .expectedDeliveryAt(shipment.getExpectedDeliveryAt())
                .pickedUpAt(shipment.getPickedUpAt())
                .deliveredAt(shipment.getDeliveredAt())
                .returnedAt(shipment.getReturnedAt())
                .cancelledAt(shipment.getCancelledAt())
                .lastSyncedAt(shipment.getLastSyncedAt())
                .createdAt(shipment.getCreatedAt())
                .updatedAt(shipment.getUpdatedAt())
                .build();
    }
}