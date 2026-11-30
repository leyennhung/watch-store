package com.watchstore.shipping.ghn.service;
// lấy danh sách dịch vụ vận chuyển khả dụng và tính phí tương ứng.
import com.watchstore.checkout.dto.internal.CheckoutAddress;
import com.watchstore.shipping.ghn.client.GhnClient;
import com.watchstore.shipping.ghn.config.GhnProperties;
import com.watchstore.shipping.ghn.dto.internal.GhnPackageInfo;
import com.watchstore.shipping.ghn.dto.request.GhnAvailableServicesRequest;
import com.watchstore.shipping.ghn.dto.request.GhnFeeRequest;
import com.watchstore.shipping.ghn.dto.response.GhnFeeResponse;
import com.watchstore.shipping.ghn.dto.response.GhnServiceResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@RequiredArgsConstructor
public class GhnShippingService {

    private final GhnClient ghnClient;
    private final GhnProperties properties;

    // ==================== SHIPPING SERVICES ====================

    // Lấy danh sách dịch vụ vận chuyển từ kho gửi tới quận/huyện nhận hàng.
    public List<GhnServiceResponse> getAvailableServices(Integer toDistrictId) {

        validateShopConfig();

        if (toDistrictId == null || toDistrictId <= 0) {
            throw badRequest("Invalid destination district");
        }

        GhnAvailableServicesRequest request = GhnAvailableServicesRequest.builder()
                .shopId(properties.getShopId())
                .fromDistrict(properties.getFromDistrictId())
                .toDistrict(toDistrictId)
                .build();

        return ghnClient.getAvailableServices(request);
    }

    // Tính phí theo dịch vụ, địa chỉ nhận hàng và thông tin kiện hàng.
    // Tính phí vận chuyển theo địa chỉ, dịch vụ và quy cách đóng gói.
    public GhnFeeResponse calculateFee(
            CheckoutAddress address,
            GhnServiceResponse service,
            GhnPackageInfo packageInfo) {

        validateShopConfig();

        if (address == null || service == null || packageInfo == null) {
            throw badRequest("Shipping information is required");
        }

        if (service.getServiceId() == null
                || service.getServiceId() <= 0
                || service.getServiceTypeId() == null
                || service.getServiceTypeId() <= 0) {
            throw badRequest("Invalid shipping service");
        }

        // Tạo request theo contract GHN.
        GhnFeeRequest request = GhnFeeRequest.builder()
                .serviceId(service.getServiceId())
                .serviceTypeId(service.getServiceTypeId())
                .fromDistrictId(properties.getFromDistrictId())
                .fromWardCode(properties.getFromWardCode())
                .toDistrictId(address.getDistrictId())
                .toWardCode(address.getWardCode())
                .weight(packageInfo.getWeight())
                .length(packageInfo.getLength())
                .width(packageInfo.getWidth())
                .height(packageInfo.getHeight())
                .insuranceValue(packageInfo.getInsuranceValue())
                .build();

        // Gọi GHN và kiểm tra kết quả tính phí.
        GhnFeeResponse response = ghnClient.calculateFee(request);

        if (response == null || response.getTotal() == null
                || response.getTotal().signum() < 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY, "Invalid GHN shipping fee");
        }

        return response;
    }

    // ==================== PRIVATE HELPERS ====================

    // Kiểm tra thông tin tài khoản GHN và địa chỉ kho gửi hàng.
    private void validateShopConfig() {
        if (properties.getToken() == null || properties.getToken().isBlank() ||
                properties.getShopId() == null || properties.getShopId() <= 0 ||
                properties.getFromDistrictId() == null || properties.getFromDistrictId() <= 0 ||
                properties.getFromWardCode() == null || properties.getFromWardCode().isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE, "GHN shipping configuration is incomplete");
        }
    }

    private ResponseStatusException badRequest(String message) {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, message);
    }
}