package com.watchstore.order.service;

import com.watchstore.order.dto.request.ReviewOrderReturnRequest;
import com.watchstore.order.dto.response.OrderReturnRequestResponse;
import com.watchstore.order.entity.Order;
import com.watchstore.order.entity.OrderReturnRequest;
import com.watchstore.order.enums.OrderReturnRequestStatus;
import com.watchstore.order.enums.OrderStatus;
import com.watchstore.order.enums.OrderStatusSource;
import com.watchstore.order.repository.OrderItemRepository;
import com.watchstore.order.repository.OrderRepository;
import com.watchstore.order.repository.OrderReturnRequestRepository;
import com.watchstore.shipping.enums.ShipmentStatus;
import com.watchstore.shipping.ghn.dto.request.GhnCreateOrderRequest;
import com.watchstore.shipping.ghn.dto.response.GhnOrderDetailResponse;
import com.watchstore.shipping.ghn.exception.GhnLookupException;
import com.watchstore.shipping.ghn.exception.GhnOperationException;
import com.watchstore.shipping.ghn.mapper.GhnShipmentRequestMapper;
import com.watchstore.shipping.ghn.mapper.GhnShipmentStatusMapper;
import com.watchstore.shipping.ghn.service.GhnPackageService;
import com.watchstore.shipping.ghn.service.GhnShipmentService;
import com.watchstore.shipping.service.mock.GhnShipmentMockService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class CustomerReturnShippingService {

    private static final String MANAGE =
            "hasRole('ADMIN') or (hasRole('STAFF') and hasAuthority('ORDER_MANAGE'))";
    private static final ZoneId ZONE = ZoneId.of("Asia/Ho_Chi_Minh");

    private final OrderRepository orders;
    private final OrderItemRepository items;
    private final OrderReturnRequestRepository returns;
    private final OrderReturnRequestService requests;
    private final OrderStatusService orderStatuses;
    private final GhnShipmentService ghn;
    private final GhnPackageService packages;
    private final GhnShipmentRequestMapper requestMapper;
    private final GhnShipmentStatusMapper statusMapper;
    private final TransactionTemplate transactions;
    private final ObjectProvider<GhnShipmentMockService> mockServiceProvider;

    @PreAuthorize(MANAGE)
    @Transactional(propagation = Propagation.NEVER)
    public OrderReturnRequestResponse review(UUID orderId, ReviewOrderReturnRequest input) {
        if (!input.getApproved()) {
            return requests.review(orderId, input);
        }

        // Ghi nhận quyết định duyệt và mã chống trùng trước khi gọi GHN.
        GhnCreateOrderRequest payload = transactions.execute(status -> {
            Order order = lockOrder(orderId);
            OrderReturnRequest request = findRequest(orderId);
            if (request.getReturnClientCode() != null
                    && request.getStatus() == OrderReturnRequestStatus.APPROVED) {
                return null;
            }

            requests.review(orderId, input);
            if (order.getStatus() != OrderStatus.DELIVERED
                    && order.getStatus() != OrderStatus.COMPLETED) {
                throw conflict("Order is no longer eligible for return shipping");
            }
            String clientCode = "RET-" + orderId;
            request.setReturnClientCode(clientCode);
            return preparePayload(order, request);
        });

        if (payload != null) submit(orderId, payload);
        return requests.getAdmin(orderId);
    }

    private GhnCreateOrderRequest preparePayload(Order order, OrderReturnRequest request) {
        ghn.validateConfiguration();
        var lines = items.findByOrder_IdOrderByIdAsc(order.getId());
        int quantity = lines.stream().mapToInt(line -> line.getQuantity()).sum();
        var parcel = packages.calculate(quantity, order.getSubtotal());
        String address = request.getPickupAddress() == null
                ? order.getAddressDetail() : request.getPickupAddress();
        var body = requestMapper.toReturnRequest(order, lines, parcel,
                request.getReturnClientCode(), address);
        request.setPickupAddress(address);
        request.setReturnShippingStatus(ShipmentStatus.CREATING);
        request.setReturnSubmittedAt(LocalDateTime.now(ZONE));
        return body;
    }

    private void submit(UUID orderId, GhnCreateOrderRequest payload) {
        try {
            String trackingCode = ghn.createOrder(payload).getOrderCode();
            transactions.executeWithoutResult(status -> {
                lockOrder(orderId);
                OrderReturnRequest request = findRequest(orderId);
                if (request.getReturnTrackingCode() == null) {
                    request.setReturnTrackingCode(trackingCode);
                    request.setReturnShippingStatus(ShipmentStatus.CREATED);
                }
            });
        } catch (GhnOperationException e) {
            log.warn("GHN return waybill requires reconciliation. orderId={}, clientOrderCode={}, reason={}",
                    orderId, payload.getClientOrderCode(), e.getMessage());
            transactions.executeWithoutResult(status -> {
                lockOrder(orderId);
                OrderReturnRequest request = findRequest(orderId);
                if (request.getReturnTrackingCode() == null) {
                    request.setReturnShippingStatus(ShipmentStatus.RECONCILIATION_REQUIRED);
                }
            });
        }
    }

    @PreAuthorize(MANAGE)
    @Transactional(propagation = Propagation.NEVER)
    public OrderReturnRequestResponse sync(UUID orderId) {
        OrderReturnRequest waybill = transactions.execute(status -> {
            OrderReturnRequest request = findRequest(orderId);
            if (request.getStatus() != OrderReturnRequestStatus.APPROVED
                    || request.getReturnClientCode() == null) {
                throw conflict("Return waybill has not been submitted");
            }
            return request;
        });

        // Tra cứu bằng mã nội bộ kể cả khi lần tạo không nhận được mã GHN.
        String clientCode = waybill.getReturnClientCode();
        GhnOrderDetailResponse detail;
        try {
            var mock = mockServiceProvider.getIfAvailable();
            String trackingCode = waybill.getReturnTrackingCode();
            // Mock chỉ áp dụng trong dev/test và với đúng mã GHN đã được lưu.
            detail = mock != null && mock.supports(trackingCode)
                    ? mock.getDetail(trackingCode, clientCode)
                    : ghn.getOrderDetailByClientCode(clientCode);
        } catch (GhnLookupException e) {
            if ("NOT_FOUND".equals(e.getCategory())) {
                retryMissingWaybill(orderId, clientCode);
                return requests.getAdmin(orderId);
            }
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY,
                    "Could not reconcile GHN return waybill", e);
        }
        if (detail == null || detail.getOrderCode() == null || detail.getOrderCode().isBlank()
                || !clientCode.equals(detail.getClientOrderCode())) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Invalid GHN return waybill");
        }
        ShipmentStatus target = statusMapper.map(detail.getStatus())
                .orElseThrow(() -> conflict("Unsupported GHN return waybill status"));

        transactions.executeWithoutResult(status -> {
            Order order = lockOrder(orderId);
            OrderReturnRequest request = findRequest(orderId);
            if (request.getStatus() != OrderReturnRequestStatus.APPROVED
                    || request.getReturnShippingStatus() == ShipmentStatus.DELIVERED) return;
            if (request.getReturnTrackingCode() != null
                    && !request.getReturnTrackingCode().equals(detail.getOrderCode())) {
                throw conflict("GHN return waybill does not match the request");
            }
            if (request.getReturnShippingStatus() != null
                    && request.getReturnShippingStatus().isAfterPickup()
                    && (target == ShipmentStatus.CREATED || target == ShipmentStatus.PICKING_UP)) {
                return;
            }

            // Vận đơn này được giao về kho, không chạy nghiệp vụ giao cho khách.
            if (target.isAfterPickup()
                    && (order.getStatus() == OrderStatus.DELIVERED
                        || order.getStatus() == OrderStatus.COMPLETED)) {
                orderStatuses.transition(order, order.getStatus(), OrderStatus.RETURNING,
                        OrderStatusSource.GHN, null, "GHN đã lấy hàng khách trả");
            }
            request.setReturnTrackingCode(detail.getOrderCode());
            request.setReturnShippingStatus(target);
        });
        return requests.getAdmin(orderId);
    }

    private void retryMissingWaybill(UUID orderId, String clientCode) {
        GhnCreateOrderRequest payload = transactions.execute(status -> {
            Order order = lockOrder(orderId);
            OrderReturnRequest request = findRequest(orderId);
            boolean abandonedSubmission = request.getReturnShippingStatus() == ShipmentStatus.CREATING
                    && request.getReturnSubmittedAt() != null
                    && request.getReturnSubmittedAt().isBefore(LocalDateTime.now(ZONE).minusMinutes(2));
            if (request.getStatus() != OrderReturnRequestStatus.APPROVED
                    || request.getReturnTrackingCode() != null
                    || (request.getReturnShippingStatus() != ShipmentStatus.RECONCILIATION_REQUIRED
                        && !abandonedSubmission)
                    || !clientCode.equals(request.getReturnClientCode())) {
                throw conflict("GHN waybill is still awaiting reconciliation");
            }

            // Chỉ gửi lại khi GHN không tìm thấy, dùng lại cùng mã nội bộ.
            return preparePayload(order, request);
        });
        if (payload != null) submit(orderId, payload);
    }

    private Order lockOrder(UUID id) {
        return orders.findByIdForUpdate(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found"));
    }

    private OrderReturnRequest findRequest(UUID id) {
        return returns.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Return request not found"));
    }

    private ResponseStatusException conflict(String message) {
        return new ResponseStatusException(HttpStatus.CONFLICT, message);
    }
}
