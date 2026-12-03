package com.watchstore.shipping.ghn.service;

import com.watchstore.shipping.ghn.client.GhnClient;
import com.watchstore.shipping.ghn.config.GhnProperties;
import com.watchstore.shipping.ghn.dto.request.GhnCreateOrderRequest;
import com.watchstore.shipping.ghn.dto.response.GhnCancelOrderResponse;
import com.watchstore.shipping.ghn.dto.response.GhnCreateOrderResponse;
import com.watchstore.shipping.ghn.dto.response.GhnOrderDetailResponse;
import com.watchstore.shipping.ghn.exception.GhnOperationException;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@RequiredArgsConstructor
public class GhnShipmentService {

    private final GhnClient ghnClient;
    private final GhnProperties properties;

    // Kiểm tra cấu hình trước khi khởi tạo yêu cầu vận đơn.
    public void validateConfiguration() {
        if (isBlank(properties.getToken()) || isBlank(properties.getBaseUrl())
                || properties.getShopId() == null || properties.getShopId() <= 0
                || properties.getFromDistrictId() == null || properties.getFromDistrictId() <= 0
                || isBlank(properties.getFromWardCode())) {
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE, "GHN configuration is incomplete");
        }
    }

    // Tạo vận đơn và kiểm tra mã vận đơn trả về.
    public GhnCreateOrderResponse createOrder(GhnCreateOrderRequest request) {
        GhnCreateOrderResponse response = ghnClient.createOrder(request);

        if (response == null || isBlank(response.getOrderCode())) {
            throw new GhnOperationException("GHN order code is missing", true);
        }

        return response;
    }

    // Tra cứu vận đơn theo mã GHN.
    public GhnOrderDetailResponse getOrderDetail(String orderCode) {
        return ghnClient.getOrderDetail(orderCode);
    }

    // Tra cứu vận đơn theo mã yêu cầu nội bộ.
    public GhnOrderDetailResponse getOrderDetailByClientCode(String clientOrderCode) {
        return ghnClient.getOrderDetailByClientCode(clientOrderCode);
    }

    // Yêu cầu hủy và kiểm tra kết quả của đúng vận đơn.
    public GhnCancelOrderResponse cancelOrder(String orderCode) {
        List<GhnCancelOrderResponse> responses = ghnClient.cancelOrder(orderCode);

        GhnCancelOrderResponse response = responses.stream()
                .filter(item -> orderCode.equals(item.getOrderCode()))
                .findFirst()
                .orElseThrow(() -> new GhnOperationException(
                        "GHN cancellation result is missing", true));

        if (!Boolean.TRUE.equals(response.getResult())) {
            throw new GhnOperationException("GHN cancellation is not confirmed", true);
        }

        return response;
    }

    private boolean isBlank(String value) {
        return value == null || value.isBlank();
    }
}