package com.watchstore.order.service;

//kiểm tra các điều kiện nghiệp vụ liên quan đến việc phân bổ serial cho đơn hàng.
import com.watchstore.order.entity.Order;
import com.watchstore.order.entity.OrderItem;
import com.watchstore.order.enums.OrderStatus;
import com.watchstore.payment.enums.PaymentMethod;
import com.watchstore.payment.enums.PaymentStatus;
import com.watchstore.product.entity.SerialNumber;
import com.watchstore.product.enums.SerialNumberStatus;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

import java.util.Objects;
import java.util.UUID;

@Component
public class OrderSerialPolicy {

    // ==================== ĐIỀU KIỆN ĐƠN HÀNG ====================

    // Chỉ cho phép phân bổ hoặc thay đổi serial khi đang chuẩn bị hàng.
    public boolean canManageSerials(Order order) {
        if (order == null || order.getStatus() != OrderStatus.CONFIRMED) {
            return false;
        }

        return order.getShippedAt() == null &&
                order.getDeliveredAt() == null &&
                order.getCompletedAt() == null &&
                order.getCancelledAt() == null;
    }

    // Kiểm tra trạng thái đơn hàng trước khi thao tác serial.
    public void validateOrder(Order order) {
        if (!canManageSerials(order)) {
            throw conflict("Serial numbers can only be managed for confirmed orders before shipment");
        }
    }

    // Kiểm tra điều kiện thanh toán trước khi phân bổ sản phẩm.
    public void validatePayment(Order order) {
        boolean validCod = order.getPaymentMethod() == PaymentMethod.COD &&
                order.getPaymentStatus() == PaymentStatus.UNPAID;

        boolean validVnpay = order.getPaymentMethod() == PaymentMethod.VNPAY &&
                order.getPaymentStatus() == PaymentStatus.PAID;

        if (!validCod && !validVnpay) {
            throw conflict("Invalid payment state for serial assignment");
        }
    }

    // ==================== ĐIỀU KIỆN ORDER ITEM ====================

    // Kiểm tra dòng sản phẩm thuộc đúng đơn hàng đang thao tác.
    public void validateOrderItem(UUID orderId, OrderItem item) {
        if (item == null || !Objects.equals(item.getOrder().getId(), orderId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Order item not found");
        }

        if (item.getQuantity() == null || item.getQuantity() <= 0) {
            throw conflict("Invalid order item quantity");
        }
    }

    // Kiểm tra số lượng serial sau khi gán không vượt quá số lượng đặt.
    public void validateAssignmentQuantity(OrderItem item, int assigned, int requested) {
        if (assigned < 0 || requested < 0 ||
                (long) assigned + requested > item.getQuantity()) {
            throw conflict("Assigned serial quantity exceeds order item quantity");
        }
    }

    // ==================== ĐIỀU KIỆN SERIAL ====================

    // Serial phải thuộc đúng variant của dòng sản phẩm.
    public void validateSerialVariant(OrderItem item, SerialNumber serial) {
        if (!Objects.equals(item.getVariant().getId(), serial.getVariant().getId())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Serial does not belong to the order variant");
        }
    }

    // Chỉ gán serial còn trong kho và chưa thuộc liên kết active nào.
    public void validateAssignableSerial(OrderItem item, SerialNumber serial, boolean assigned) {
        validateSerialVariant(item, serial);

        if (serial.getStatus() != SerialNumberStatus.IN_STOCK || assigned) {
            throw conflict("Serial is unavailable: " + serial.getSerialNumber());
        }
    }

    // Chỉ thu hồi serial đang được giữ cho đơn hàng.
    public void validateReleasableSerial(OrderItem item, SerialNumber serial) {
        validateSerialVariant(item, serial);

        if (serial.getStatus() != SerialNumberStatus.RESERVED) {
            throw conflict("Only reserved serial numbers can be released");
        }
    }

    private ResponseStatusException conflict(String message) {
        return new ResponseStatusException(HttpStatus.CONFLICT, message);
    }
}