package com.watchstore.shipping.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ShipmentReconciliationRequest {
    @NotBlank
    private String resolution;
    @Size(max = 100)
    private String trackingCode;
    @NotBlank
    @Size(max = 500)
    private String reason;
    private boolean verifiedInSandbox;
}
