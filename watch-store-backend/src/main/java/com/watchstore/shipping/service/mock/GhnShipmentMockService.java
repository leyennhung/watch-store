package com.watchstore.shipping.service.mock;

import com.watchstore.shipping.ghn.config.GhnProperties;
import com.watchstore.shipping.ghn.dto.response.GhnOrderDetailResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Service;

import java.util.Objects;
import java.util.Set;

@Slf4j
@Service
@Profile("(dev | test) & !prod")
@RequiredArgsConstructor
public class GhnShipmentMockService {

    private final GhnProperties properties;

    private static final Set<String> SUPPORTED_STATUSES = Set.of(
            "ready_to_pick", "picking", "picked",
            "storing", "transporting", "delivering",
            "delivered", "delivery_fail", "cancel",
            "returning", "returned"
    );

    // Kiểm tra vận đơn có được phép sử dụng dữ liệu Mock hay không.
    public boolean supports(String trackingCode) {
        GhnProperties.Mock mock = properties.getMock();

        return mock.isEnabled()
                && trackingCode != null
                && !trackingCode.isBlank()
                && Objects.equals(mock.getTrackingCode(), trackingCode);
    }

    // Giả lập thông tin vận đơn do GHN trả về.
    public GhnOrderDetailResponse getDetail(String trackingCode, String clientOrderCode) {
        if (!supports(trackingCode)) {
            throw new IllegalStateException("GHN mock is not enabled for this shipment");
        }

        String status = properties.getMock().getStatus();

        if (status == null || !SUPPORTED_STATUSES.contains(status)) {
            throw new IllegalStateException("Unsupported GHN mock status: " + status);
        }

        log.warn("[GHN MOCK] trackingCode={}, status={}", trackingCode, status);

        GhnOrderDetailResponse response = new GhnOrderDetailResponse();
        response.setOrderCode(trackingCode);
        response.setClientOrderCode(clientOrderCode);
        response.setStatus(status);

        return response;
    }
}