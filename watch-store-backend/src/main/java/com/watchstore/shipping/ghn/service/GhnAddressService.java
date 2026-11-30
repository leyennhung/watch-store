package com.watchstore.shipping.ghn.service;

import com.watchstore.checkout.dto.internal.CheckoutAddress;
import com.watchstore.checkout.dto.request.ShippingAddressRequest;
import com.watchstore.shipping.ghn.client.GhnClient;
import com.watchstore.shipping.ghn.dto.response.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Objects;

@Service
@RequiredArgsConstructor
public class GhnAddressService {

    private final GhnClient ghnClient;

    //ADDRESS LOOKUP

    // Lấy danh sách tỉnh/thành phố.
    public List<GhnProvinceResponse> getProvinces() {
        return ghnClient.getProvinces();
    }

    // Lấy danh sách quận/huyện theo tỉnh/thành phố.
    public List<GhnDistrictResponse> getDistricts(Integer provinceId) {
        if (provinceId == null || provinceId <= 0) {
            throw badRequest("Invalid province ID");
        }

        return ghnClient.getDistricts(provinceId);
    }

    // Lấy danh sách phường/xã theo quận/huyện.
    public List<GhnWardResponse> getWards(Integer districtId) {
        if (districtId == null || districtId <= 0) {
            throw badRequest("Invalid district ID");
        }

        return ghnClient.getWards(districtId);
    }

    // ADDRESS VALIDATION

    // Xác thực địa chỉ giao hàng và tạo snapshot sử dụng trong Checkout.
    public CheckoutAddress resolveAddress(ShippingAddressRequest request) {

        if (request == null) throw badRequest("Shipping address is required");

        // 1. Kiểm tra tỉnh/thành phố tồn tại trong danh sách GHN.
        GhnProvinceResponse province = getProvinces().stream()
                .filter(item -> Objects.equals(item.getProvinceId(), request.getProvinceId()))
                .findFirst()
                .orElseThrow(() -> badRequest("Invalid shipping province"));

        // 2. Kiểm tra quận/huyện thuộc tỉnh/thành phố đã chọn.
        GhnDistrictResponse district = getDistricts(province.getProvinceId()).stream()
                .filter(item -> Objects.equals(item.getDistrictId(), request.getDistrictId()))
                .filter(item -> Objects.equals(item.getProvinceId(), province.getProvinceId()))
                .findFirst()
                .orElseThrow(() -> badRequest("Invalid shipping district"));

        // 3. Kiểm tra phường/xã thuộc quận/huyện đã chọn.
        GhnWardResponse ward = getWards(district.getDistrictId()).stream()
                .filter(item -> Objects.equals(item.getWardCode(), request.getWardCode()))
                .filter(item -> Objects.equals(item.getDistrictId(), district.getDistrictId()))
                .findFirst()
                .orElseThrow(() -> badRequest("Invalid shipping ward"));

        // 4. Tạo snapshot địa chỉ từ dữ liệu đã xác thực.
        return CheckoutAddress.builder()
                .recipientName(normalize(request.getRecipientName()))
                .recipientPhone(normalize(request.getRecipientPhone()))
                .recipientEmail(normalize(request.getRecipientEmail()))
                .provinceId(province.getProvinceId())
                .districtId(district.getDistrictId())
                .wardCode(ward.getWardCode())
                .provinceName(province.getProvinceName())
                .districtName(district.getDistrictName())
                .wardName(ward.getWardName())
                .addressDetail(normalize(request.getAddressDetail()))
                .build();
    }

    // PRIVATE HELPERS

    // Loại bỏ khoảng trắng thừa, chuyển chuỗi rỗng thành null.
    private String normalize(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }

    private ResponseStatusException badRequest(String message) {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, message);
    }
}