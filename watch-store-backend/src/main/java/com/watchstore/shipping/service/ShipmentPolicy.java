package com.watchstore.shipping.service;

import com.watchstore.order.entity.Order;
import com.watchstore.order.entity.OrderItem;
import com.watchstore.order.enums.OrderStatus;
import com.watchstore.payment.enums.PaymentMethod;
import com.watchstore.payment.enums.PaymentStatus;
import com.watchstore.shipping.entity.Shipment;
import com.watchstore.shipping.enums.ShipmentStatus;
import com.watchstore.shipping.enums.ShippingProvider;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Component
public class ShipmentPolicy {

    // Kiểm tra điều kiện tạo vận đơn.
    public void validateCreate(Order order) {
        validateBeforeHandover(order);
        validatePayment(order);
        validateRecipient(order);

        if (order.getShippingServiceId() == null || order.getShippingServiceId() <= 0) {
            throw conflict("Invalid shipping service");
        }
    }

    // Kiểm tra sản phẩm và tính tổng số lượng đóng gói.
    public int validateItems(List<OrderItem> items) {
        if (items == null || items.isEmpty()) {
            throw conflict("Order has no items");
        }
        int totalQuantity = 0;
        for (OrderItem item : items) {
            if (item.getQuantity() == null || item.getQuantity() <= 0) {
                throw conflict("Invalid order item quantity");
            }
            totalQuantity = Math.addExact(totalQuantity, item.getQuantity());
        }
        return totalQuantity;
    }

    // Kiểm tra điều kiện hủy vận đơn trước khi bàn giao.
    public void validateCancel(Order order, Shipment shipment) {

        // 1. Kiểm tra nhà vận chuyển và trạng thái đơn hàng.
        validateProvider(shipment);
        validateBeforeHandover(order);

        // 2. Chỉ cho phép hủy vận đơn chưa được lấy hàng.
        if (!shipment.getStatus().isCancellable()) {
            throw conflict("Shipment cannot be cancelled: " + shipment.getStatus());
        }

        // 3. Không hủy khi đã có bằng chứng bàn giao.
        if (shipment.getPickedUpAt() != null ||
                shipment.getDeliveredAt() != null ||
                shipment.getReturnedAt() != null ||
                shipment.getStatus().isAfterPickup()) {
            throw conflict("Shipment has already been handed over");
        }

        // 4. Không hủy khi đang xử lý hoặc kết quả GHN chưa rõ.
        if (shipment.getPendingOperation() != null ||
                (shipment.getFailureReason() != null &&
                        !shipment.getFailureReason().isBlank())) {
            throw conflict("Shipment requires reconciliation before cancellation");
        }

        // 5. Kiểm tra mã vận đơn GHN.
        if (shipment.getTrackingCode() == null || shipment.getTrackingCode().isBlank()) {
            throw conflict("Shipment tracking code is required");
        }
    }

    // Kiểm tra điều kiện đồng bộ vận đơn.
    public void validateSync(Shipment shipment) {
        validateProvider(shipment);

        if (shipment.getStatus() == ShipmentStatus.CREATE_FAILED) {
            throw conflict("Failed shipment cannot be synchronized");
        }

        if (shipment.getStatus() == ShipmentStatus.CREATING
                || shipment.getStatus() == ShipmentStatus.CANCELLING) {
            throw conflict("Shipment operation is still processing");
        }

        if (isBlank(shipment.getTrackingCode())
                && isBlank(shipment.getClientOrderCode())) {
            throw conflict("Shipment reference is missing");
        }
    }

    // Chỉ thao tác trước khi bàn giao hàng.
    private void validateBeforeHandover(Order order) {
        if (order.getStatus() != OrderStatus.CONFIRMED
                || order.getShippedAt() != null
                || order.getDeliveredAt() != null
                || order.getCompletedAt() != null
                || order.getCancelledAt() != null) {
            throw conflict("Order is no longer eligible for shipment management");
        }
    }

    // Kiểm tra trạng thái thanh toán.
    private void validatePayment(Order order) {
        boolean validCod = order.getPaymentMethod() == PaymentMethod.COD
                && order.getPaymentStatus() == PaymentStatus.UNPAID;

        boolean validVnpay = order.getPaymentMethod() == PaymentMethod.VNPAY
                && order.getPaymentStatus() == PaymentStatus.PAID;

        if (!validCod && !validVnpay) {
            throw conflict("Invalid order payment state");
        }
    }

    // Kiểm tra snapshot địa chỉ người nhận.
    private void validateRecipient(Order order) {
        if (isBlank(order.getRecipientName()) || isBlank(order.getRecipientPhone())
                || order.getDistrictId() == null || order.getDistrictId() <= 0
                || isBlank(order.getWardCode()) || isBlank(order.getAddressDetail())) {
            throw conflict("Invalid order recipient information");
        }
    }

    private boolean isBlank(String value) {
        return value == null || value.isBlank();
    }

    private ResponseStatusException conflict(String message) {
        return new ResponseStatusException(HttpStatus.CONFLICT, message);
    }

    // Kiểm tra nhà cung cấp vận chuyển được hỗ trợ.
    private void validateProvider(Shipment shipment) {
        if (shipment.getProvider() != ShippingProvider.GHN) {
            throw conflict("Unsupported shipping provider");
        }
    }
}