package com.watchstore.shipping.ghn.mapper;

import com.watchstore.order.entity.Order;
import com.watchstore.order.entity.OrderItem;
import com.watchstore.payment.enums.PaymentMethod;
import com.watchstore.shipping.dto.request.ShipmentCreateRequest;
import com.watchstore.shipping.ghn.config.GhnProperties;
import com.watchstore.shipping.ghn.dto.internal.GhnPackageInfo;
import com.watchstore.shipping.ghn.dto.request.GhnCreateOrderRequest;
import com.watchstore.shipping.ghn.dto.request.GhnOrderItemRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.List;

@Component
@RequiredArgsConstructor
public class GhnShipmentRequestMapper {

    private final GhnProperties properties;

    // Chuyển snapshot đơn hàng thành request tạo vận đơn GHN.
    public GhnCreateOrderRequest toCreateRequest(
            Order order, List<OrderItem> items, GhnPackageInfo packageInfo,
            String clientOrderCode, ShipmentCreateRequest request) {

        // 1. Xác định số tiền cần thu hộ.
        long codAmount = calculateCodAmount(order);

        // 2. Xác định chính sách kiểm tra hàng.
        String requiredNote = request.getRequiredNote() == null
                ? properties.getShipment().getRequiredNote()
                : request.getRequiredNote();

        // 3. Mapping thông tin đơn hàng và kiện hàng.
        return GhnCreateOrderRequest.builder()
                .paymentTypeId(properties.getShipment().getPaymentTypeId())
                .requiredNote(requiredNote)
                .note(normalize(request.getNote()))
                .clientOrderCode(clientOrderCode)
                .toName(order.getRecipientName())
                .toPhone(order.getRecipientPhone())
                .toAddress(order.getAddressDetail())
                .toDistrictId(order.getDistrictId())
                .toWardCode(order.getWardCode())
                .serviceId(order.getShippingServiceId())
                .weight(packageInfo.getWeight())
                .length(packageInfo.getLength())
                .width(packageInfo.getWidth())
                .height(packageInfo.getHeight())
                .insuranceValue(packageInfo.getInsuranceValue())
                .codAmount(codAmount)
                .content("HORLOGE - " + order.getOrderCode())
                .items(items.stream().map(this::toItemRequest).toList())
                .build();
    }

    // Vận đơn trả là một chuyến mới từ khách về kho, với COD bằng 0.
    public GhnCreateOrderRequest toReturnRequest(Order order, List<OrderItem> items,
            GhnPackageInfo packageInfo, String clientCode, String pickupAddress) {
        var warehouse = properties.getReturnWarehouse();
        String warehouseName = normalizeWarehouseSetting(warehouse.getName());
        String warehousePhone = normalizeWarehouseSetting(warehouse.getPhone());
        String warehouseAddress = normalizeWarehouseSetting(warehouse.getAddress());
        if (warehouseName == null || warehousePhone == null
                || warehouseAddress == null || warehouse.getServiceTypeId() <= 0) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                    "GHN return warehouse configuration is incomplete");
        }
        return GhnCreateOrderRequest.builder()
                .clientOrderCode(clientCode)
                .fromName(order.getRecipientName())
                .fromPhone(order.getRecipientPhone())
                .fromAddress(pickupAddress)
                .fromProvinceName(order.getProvinceName())
                .fromDistrictName(order.getDistrictName())
                .fromWardName(order.getWardName())
                .toName(warehouseName)
                .toPhone(warehousePhone)
                .toAddress(warehouseAddress)
                .toDistrictId(properties.getFromDistrictId())
                .toWardCode(properties.getFromWardCode())
                .serviceTypeId(warehouse.getServiceTypeId())
                .paymentTypeId(1)
                .requiredNote(properties.getShipment().getRequiredNote())
                .weight(packageInfo.getWeight())
                .length(packageInfo.getLength())
                .width(packageInfo.getWidth())
                .height(packageInfo.getHeight())
                .insuranceValue(packageInfo.getInsuranceValue())
                .codAmount(0L)
                .content("Tra hang " + order.getOrderCode())
                .items(items.stream().map(this::toItemRequest).toList())
                .build();
    }

    // Mapping sản phẩm tại thời điểm đặt hàng.
    private GhnOrderItemRequest toItemRequest(OrderItem item) {
        return GhnOrderItemRequest.builder()
                .name(item.getProductName())
                .code(item.getSku())
                .quantity(item.getQuantity())
                .price(toVnd(item.getUnitPrice()))
                .build();
    }

    // COD thu toàn bộ tổng thanh toán, VNPay không thu hộ.
    private long calculateCodAmount(Order order) {
        long amount = order.getPaymentMethod() == PaymentMethod.COD
                ? toVnd(order.getTotalAmount()) : 0L;

        if (amount > properties.getShipment().getMaxCodAmount()) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Order exceeds supported COD amount");
        }

        return amount;
    }

    // GHN sử dụng số tiền nguyên theo đơn vị VND.
    private long toVnd(BigDecimal amount) {
        try {
            if (amount == null || amount.signum() < 0) {
                throw new ArithmeticException("Invalid amount");
            }

            return amount.longValueExact();

        } catch (ArithmeticException e) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Invalid VND amount");
        }
    }

    private String normalize(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }

    // Một số cách nạp .env giữ nguyên dấu nháy bao quanh giá trị cấu hình.
    private String normalizeWarehouseSetting(String value) {
        String normalized = normalize(value);
        if (normalized == null || normalized.length() < 2) return normalized;

        if ((normalized.startsWith("\"") && normalized.endsWith("\""))
                || (normalized.startsWith("'") && normalized.endsWith("'"))) {
            return normalize(normalized.substring(1, normalized.length() - 1));
        }
        return normalized;
    }
}
