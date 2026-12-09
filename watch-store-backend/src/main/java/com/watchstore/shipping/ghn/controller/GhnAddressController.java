package com.watchstore.shipping.ghn.controller;

import com.watchstore.shipping.ghn.dto.response.*;
import com.watchstore.shipping.ghn.service.GhnAddressService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/shipping/ghn")
@RequiredArgsConstructor
@PreAuthorize("hasRole('CUSTOMER')")
public class GhnAddressController {

    private final GhnAddressService addressService;

    // Lấy danh sách tỉnh/thành phố.
    @GetMapping("/provinces")
    public List<GhnProvinceResponse> getProvinces() {
        return addressService.getProvinces();
    }

    // Lấy danh sách quận/huyện theo tỉnh/thành phố.
    @GetMapping("/districts")
    public List<GhnDistrictResponse> getDistricts(@RequestParam Integer provinceId) {
        return addressService.getDistricts(provinceId);
    }

    // Lấy danh sách phường/xã theo quận/huyện.
    @GetMapping("/wards")
    public List<GhnWardResponse> getWards(@RequestParam Integer districtId) {
        return addressService.getWards(districtId);
    }
}