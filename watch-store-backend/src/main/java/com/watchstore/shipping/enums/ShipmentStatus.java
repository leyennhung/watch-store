package com.watchstore.shipping.enums;

public enum ShipmentStatus {
    PENDING,
    CREATING,
    CREATED,
    CREATE_FAILED,
    RECONCILIATION_REQUIRED,
    CANCELLING,
    PICKING_UP,
    PICKED_UP,
    IN_TRANSIT,
    DELIVERING,
    DELIVERED,
    DELIVERY_FAILED,
    RETURNING,
    RETURNED,
    CANCELLED;

    // Kiểm tra vận đơn có đang chặn các thao tác trên đơn hàng.
    public boolean isBlocking() {
        return this != CANCELLED && this != CREATE_FAILED;
    }

    // Chỉ cho phép yêu cầu hủy trước khi GHN lấy hàng.
    public boolean isCancellable() {
        return this == CREATED || this == PICKING_UP;
    }

    // Kiểm tra trạng thái cho thấy hàng đã được bàn giao.
    public boolean isAfterPickup() {
        return switch (this) {
            case PICKED_UP, IN_TRANSIT, DELIVERING, DELIVERED,
                 DELIVERY_FAILED, RETURNING, RETURNED -> true;
            default -> false;
        };
    }

    // Kiểm tra vận đơn đang thực hiện thao tác với GHN.
    public boolean isProcessing() {
        return this == CREATING || this == CANCELLING;
    }
}