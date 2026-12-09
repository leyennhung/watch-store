package com.watchstore.shipping.controller;

import com.watchstore.shipping.dto.request.GhnSandboxWebhookRequest;
import com.watchstore.shipping.dto.response.ShipmentActionResponse;
import com.watchstore.shipping.enums.ShippingProvider;
import com.watchstore.shipping.repository.ShipmentRepository;
import com.watchstore.shipping.service.SandboxGhnGuard;
import com.watchstore.shipping.service.ShipmentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Profile;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@Profile("(dev | test) & !prod")
@ConditionalOnProperty(prefix = "ghn.webhook", name = "sandbox-enabled", havingValue = "true")
@RequiredArgsConstructor
@RequestMapping("/api/v1/mgmt/shipping/ghn/sandbox")
public class GhnSandboxWebhookController {
    private final ShipmentRepository shipmentRepository;
    private final ShipmentService shipmentService;
    private final SandboxGhnGuard guard;

    // Callback giả lập chỉ kích hoạt tra cứu, không nhận trạng thái từ client.
    @PostMapping("/webhook")
    @PreAuthorize("hasRole('ADMIN') or (hasRole('STAFF') and hasAuthority('ORDER_MANAGE'))")
    public ShipmentActionResponse webhook(@Valid @RequestBody GhnSandboxWebhookRequest request) {
        guard.validate();
        var candidate = shipmentRepository.findSyncCandidate(ShippingProvider.GHN, request.getOrderCode().trim())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Shipment not found"));
        return shipmentService.syncShipment(candidate.getOrderId(), candidate.getShipmentId());
    }
}
