package com.watchstore.checkout.integration;

import com.watchstore.checkout.dto.internal.CheckoutContext;
import com.watchstore.checkout.dto.response.ShippingOptionResponse;
import com.watchstore.shipping.ghn.dto.internal.GhnPackageInfo;
import com.watchstore.shipping.ghn.dto.response.GhnFeeResponse;
import com.watchstore.shipping.ghn.dto.response.GhnServiceResponse;
import com.watchstore.shipping.ghn.service.GhnPackageService;
import com.watchstore.shipping.ghn.service.GhnShippingService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Objects;

@Component
@RequiredArgsConstructor
public class GhnCheckoutShippingProvider implements CheckoutShippingProvider {

    private static final int LIGHT_SERVICE_TYPE = 2;

    private final GhnShippingService shippingService;
    private final GhnPackageService packageService;

    // Lấy danh sách dịch vụ kèm phí vận chuyển cho Checkout.
    @Override
    public List<ShippingOptionResponse> getShippingOptions(
            CheckoutContext context) {

        GhnPackageInfo packageInfo = packageService.calculate(
                context.getTotalQuantity(), context.getSubtotal());

        return getSupportedServices(context).stream()
                .map(service -> calculateOption(context, service, packageInfo))
                .toList();
    }

    // Xác thực dịch vụ khách hàng đã chọn và tính lại phí.
    @Override
    public ShippingOptionResponse calculateShipping(
            CheckoutContext context, Integer serviceId) {

        GhnServiceResponse service = getSupportedServices(context).stream()
                .filter(item -> Objects.equals(item.getServiceId(), serviceId))
                .findFirst()
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Shipping service is no longer available"));

        GhnPackageInfo packageInfo = packageService.calculate(
                context.getTotalQuantity(), context.getSubtotal());

        return calculateOption(context, service, packageInfo);
    }

    // Chỉ lấy dịch vụ hàng nhẹ phù hợp với sản phẩm đồng hồ.
    private List<GhnServiceResponse> getSupportedServices(
            CheckoutContext context) {

        return shippingService
                .getAvailableServices(context.getAddress().getDistrictId())
                .stream()
                .filter(Objects::nonNull)
                .filter(service -> service.getServiceId() != null
                        && service.getServiceId() > 0)
                .filter(service -> Integer.valueOf(LIGHT_SERVICE_TYPE)
                        .equals(service.getServiceTypeId()))
                .toList();
    }

    // Tính phí và chuyển response GHN sang response của Checkout.
    private ShippingOptionResponse calculateOption(
            CheckoutContext context,
            GhnServiceResponse service,
            GhnPackageInfo packageInfo) {

        GhnFeeResponse fee = shippingService.calculateFee(
                context.getAddress(), service, packageInfo);

        return ShippingOptionResponse.builder()
                .serviceId(service.getServiceId())
                .serviceName(service.getShortName())
                .fee(fee.getTotal())
                .estimatedDeliveryTime(null)
                .build();
    }
}