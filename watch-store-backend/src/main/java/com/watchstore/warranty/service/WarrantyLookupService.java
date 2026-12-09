package com.watchstore.warranty.service;
import com.watchstore.order.enums.OrderStatus;
import com.watchstore.order.repository.OrderItemSerialRepository;
import com.watchstore.product.repository.SerialNumberRepository;
import com.watchstore.warranty.dto.response.WarrantyLookupResponse;
import com.watchstore.warranty.enums.WarrantyStatus;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
import java.time.*;
import java.time.temporal.ChronoUnit;

@Service
@RequiredArgsConstructor
public class WarrantyLookupService {
    private final SerialNumberRepository serials;
    private final OrderItemSerialRepository assignments;

    // Đọc nhất quán serial và lịch sử bán hàng, không cập nhật tồn kho.
    @Transactional(readOnly = true, isolation = Isolation.REPEATABLE_READ)
    public WarrantyLookupResponse lookup(String input) {
        String number = input == null ? "" : input.strip();
        if (number.isEmpty() || number.length() > 100 || number.chars().anyMatch(Character::isISOControl))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid serial number");
        var serial = serials.findBySerialNumber(number).orElse(null);
        if (serial == null) return status(WarrantyStatus.NOT_FOUND);

        // Ưu tiên giao dịch hiện tại; không lấy bảo hành của lần bán cũ.
        var current = assignments.findBySerialNumber_IdAndReleasedAtIsNull(serial.getId()).orElse(null);
        if (current == null) {
            boolean revoked = assignments.findBySerialNumber_IdOrderByAssignedAtDesc(serial.getId())
                    .stream().anyMatch(a -> a.getWarrantyRevokedAt() != null);
            return status(revoked ? WarrantyStatus.REVOKED : WarrantyStatus.NOT_ACTIVATED);
        }
        var item = current.getOrderItem();
        var order = item.getOrder();
        if (current.getWarrantyRevokedAt() != null || current.getReturnDisposition() != null ||
                order.getStatus() == OrderStatus.RETURNED) return status(WarrantyStatus.REVOKED);
        if (order.getStatus() == OrderStatus.RETURNING) return status(WarrantyStatus.UNAVAILABLE);
        if (order.getStatus() != OrderStatus.DELIVERED && order.getStatus() != OrderStatus.COMPLETED)
            return status(WarrantyStatus.NOT_ACTIVATED);
        if (order.getDeliveredAt() == null) return status(WarrantyStatus.UNAVAILABLE);

        // Sử dụng snapshot tại thời điểm mua, không tính lại từ WarrantyPolicy.
        var start = current.getWarrantyStartDate();
        var end = current.getWarrantyEndDate();
        Integer duration = item.getWarrantyDuration();
        var unit = item.getWarrantyUnit();
        if ((duration == null && unit == null || Integer.valueOf(0).equals(duration)) && start == null && end == null)
            return status(WarrantyStatus.NO_WARRANTY);
        if (duration == null || duration <= 0 || unit == null || start == null || end == null ||
                end.isBefore(start)) return status(WarrantyStatus.UNAVAILABLE);
        LocalDate today = LocalDate.now(ZoneId.of("Asia/Ho_Chi_Minh"));
        if (today.isBefore(start)) return status(WarrantyStatus.UNAVAILABLE);
        WarrantyStatus state = today.isAfter(end) ? WarrantyStatus.EXPIRED : WarrantyStatus.ACTIVE;
        return WarrantyLookupResponse.builder().serialNumber(serial.getSerialNumber())
                .productName(item.getProductName()).productSlug(item.getProductSlug()).sku(item.getSku())
                .imageUrl(item.getImageUrl()).warrantyDescription(item.getWarrantyDescription())
                .warrantyDuration(duration).warrantyUnit(unit).warrantyStartDate(start).warrantyEndDate(end)
                .warrantyStatus(state).remainingDays(Math.max(0, ChronoUnit.DAYS.between(today, end))).build();
    }

    private WarrantyLookupResponse status(WarrantyStatus state) {
        return WarrantyLookupResponse.builder().warrantyStatus(state).build();
    }
}
