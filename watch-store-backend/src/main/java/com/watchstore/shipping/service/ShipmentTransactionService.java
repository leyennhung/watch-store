package com.watchstore.shipping.service;
import com.watchstore.order.enums.OrderStatus;
import com.watchstore.order.service.OrderHandoverService;
import com.watchstore.order.service.OrderDeliveryService;
import com.watchstore.order.service.OrderReturnService;
import com.watchstore.shipping.enums.ShippingProvider;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.watchstore.order.entity.Order;
import com.watchstore.order.entity.OrderItem;
import com.watchstore.order.repository.OrderRepository;
import com.watchstore.order.repository.OrderItemRepository;
import com.watchstore.shipping.dto.internal.ShipmentCreateContext;
import com.watchstore.shipping.dto.internal.ShipmentOperationContext;
import com.watchstore.shipping.dto.request.ShipmentCreateRequest;
import com.watchstore.shipping.dto.response.ShipmentActionResponse;
import com.watchstore.shipping.entity.Shipment;
import com.watchstore.shipping.enums.ShipmentStatus;
import com.watchstore.shipping.enums.ShipmentOperation;
import com.watchstore.shipping.repository.ShipmentRepository;
import com.watchstore.shipping.mapper.ShipmentMapper;
import com.watchstore.shipping.ghn.dto.internal.GhnPackageInfo;
import com.watchstore.shipping.ghn.dto.request.GhnCreateOrderRequest;
import com.watchstore.shipping.ghn.dto.response.GhnCreateOrderResponse;
import com.watchstore.shipping.ghn.dto.response.GhnOrderDetailResponse;
import com.watchstore.shipping.ghn.dto.response.GhnCancelOrderResponse;
import com.watchstore.shipping.ghn.mapper.GhnShipmentRequestMapper;
import com.watchstore.shipping.ghn.mapper.GhnShipmentStatusMapper;
import com.watchstore.shipping.ghn.service.GhnPackageService;
import com.watchstore.inventory.service.InventoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.*;
import java.time.format.DateTimeParseException;
import java.util.List;
import java.util.Objects;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ShipmentTransactionService {

    private static final ZoneId ZONE = ZoneId.of("Asia/Ho_Chi_Minh");
    private static final Duration OPERATION_TIMEOUT = Duration.ofMinutes(2);

    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final ShipmentRepository shipmentRepository;

    private final InventoryService inventoryService;
    private final GhnPackageService ghnPackageService;

    private final ShipmentPolicy shipmentPolicy;
    private final ShipmentMapper shipmentMapper;
    private final GhnShipmentRequestMapper ghnShipmentRequestMapper;
    private final GhnShipmentStatusMapper ghnShipmentStatusMapper;
    private final OrderHandoverService orderHandoverService;
    private final OrderDeliveryService orderDeliveryService;
    private final OrderReturnService orderReturnService;
    private final ObjectMapper objectMapper;

    // ==================== CREATE SHIPMENT ====================

    // Chuẩn bị và lưu yêu cầu tạo vận đơn trước khi gọi GHN.
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public ShipmentCreateContext prepareCreate(UUID orderId, ShipmentCreateRequest request) {

        // 1. Khóa đơn hàng và kiểm tra điều kiện tạo vận đơn.
        Order order = lockOrder(orderId);
        shipmentPolicy.validateCreate(order);

        if (shipmentRepository.existsBlockingShipment(orderId)) {
            throw conflict("Order already has an active or unresolved shipment");
        }

        // 2. Kiểm tra reservation và toàn bộ serial đã phân bổ.
        inventoryService.validateShipmentReadiness(orderId);

        // 3. Lấy danh sách sản phẩm và tính tổng số lượng.
        List<OrderItem> items = orderItemRepository.findByOrder_IdOrderByIdAsc(orderId);
        int totalQuantity = shipmentPolicy.validateItems(items);

        // 4. Tính quy cách đóng gói.
        GhnPackageInfo packageInfo = ghnPackageService.calculate(
                totalQuantity, order.getSubtotal());

        // 5. Sinh mã yêu cầu ổn định để tạo và đối soát vận đơn GHN.
        String clientOrderCode = "HL-" + UUID.randomUUID().toString().replace("-", "");

        // 6. Mapping request từ snapshot đơn hàng.
        GhnCreateOrderRequest ghnRequest = ghnShipmentRequestMapper.toCreateRequest(
                order, items, packageInfo, clientOrderCode, request);

        // 7. Lưu vận đơn nội bộ trước khi gọi GHN.
        Shipment shipment = Shipment.builder()
                .order(order)
                .provider(ShippingProvider.GHN)
                .status(ShipmentStatus.CREATING)
                .clientOrderCode(clientOrderCode)
                .serviceId(ghnRequest.getServiceId())
                .serviceTypeId(ghnRequest.getServiceTypeId())
                .shippingFee(order.getShippingFee())
                .codAmount(BigDecimal.valueOf(ghnRequest.getCodAmount()))
                .insuranceValue(BigDecimal.valueOf(packageInfo.getInsuranceValue()))
                .weight(packageInfo.getWeight())
                .length(packageInfo.getLength())
                .width(packageInfo.getWidth())
                .height(packageInfo.getHeight())
                .pendingOperation(ShipmentOperation.CREATE)
                .operationStartedAt(now())
                .requestPayload(toJson(ghnRequest))
                .build();

        shipmentRepository.saveAndFlush(shipment);

        // 8. Trả dữ liệu cần thiết để gọi GHN ngoài transaction.
        return ShipmentCreateContext.builder()
                .orderId(orderId)
                .shipmentId(shipment.getId())
                .request(ghnRequest)
                .build();
    }

    // Hoàn tất tạo vận đơn sau khi GHN trả kết quả thành công.
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public ShipmentActionResponse completeCreate(
            UUID orderId, UUID shipmentId, GhnCreateOrderResponse response) {

        lockOrder(orderId);
        Shipment shipment = lockShipment(orderId, shipmentId);

        if (shipment.getPendingOperation() != ShipmentOperation.CREATE
                || !isProcessingCreate(shipment.getStatus())) {
            throw conflict("Shipment is no longer processing creation");
        }

        if (response == null || isBlank(response.getOrderCode())) {
            throw conflict("Invalid GHN creation result");
        }

        // 1. Lưu mã vận đơn GHN.
        shipment.setTrackingCode(response.getOrderCode());
        shipment.setStatus(ShipmentStatus.CREATED);

        // 2. Lưu phí vận chuyển thực tế nếu hợp lệ.
        if (response.getTotalFee() != null
                && response.getTotalFee().signum() >= 0) {
            shipment.setShippingFee(response.getTotalFee());
        }

        // 3. Lưu thời gian giao hàng dự kiến và response.
        shipment.setExpectedDeliveryAt(
                parseGhnDateTime(response.getExpectedDeliveryTime()));

        shipment.setProviderResponse(toJson(response));

        // 4. Hoàn tất thao tác tạo vận đơn.
        clearOperation(shipment);
        shipment.setLastSyncedAt(now());

        return saveResponse(shipment);
    }

    // ==================== CANCEL SHIPMENT ====================

    // Chuẩn bị yêu cầu hủy vận đơn.
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public ShipmentOperationContext prepareCancel(
            UUID orderId, UUID shipmentId) {

        Order order = lockOrder(orderId);
        Shipment shipment = lockShipment(orderId, shipmentId);

        // 1. Kiểm tra chưa bàn giao hàng và có thể hủy.
        shipmentPolicy.validateCancel(order, shipment);

        // 2. Đánh dấu đang xử lý hủy.
        shipment.setStatus(ShipmentStatus.CANCELLING);
        shipment.setPendingOperation(ShipmentOperation.CANCEL);
        shipment.setReconciliationAttempts(0);
        shipment.setConsecutiveNotFound(0);
        shipment.setLastReconciliationAt(null);
        shipment.setNextReconciliationAt(null);
        shipment.setLastReconciliationError(null);
        shipment.setManualReviewRequired(false);
        shipment.setReconciliationResolvedAt(null);
        shipment.setReconciliationResolvedBy(null);
        shipment.setReconciliationNote(null);
        shipment.setOperationStartedAt(now());
        shipment.setFailureReason(null);

        shipmentRepository.saveAndFlush(shipment);

        return toOperationContext(shipment);
    }

    // Hoàn tất hủy khi GHN đã xác nhận thành công.
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public ShipmentActionResponse completeCancel(
            UUID orderId, UUID shipmentId, GhnCancelOrderResponse response) {

        lockOrder(orderId);
        Shipment shipment = lockShipment(orderId, shipmentId);

        if (shipment.getStatus() == ShipmentStatus.CANCELLED) {
            return shipmentMapper.toActionResponse(shipment);
        }

        if (shipment.getPendingOperation() != ShipmentOperation.CANCEL
                || shipment.getPickedUpAt() != null
                || !isProcessingCancel(shipment.getStatus())) {
            throw conflict("Shipment is no longer processing cancellation");
        }

        // Kiểm tra kết quả hủy đúng vận đơn.
        if (response == null
                || !Boolean.TRUE.equals(response.getResult())
                || !Objects.equals(response.getOrderCode(), shipment.getTrackingCode())) {
            throw conflict("GHN cancellation is not confirmed");
        }

        shipment.setStatus(ShipmentStatus.CANCELLED);
        shipment.setProviderStatus("cancel");
        shipment.setCancelledAt(now());
        shipment.setProviderResponse(toJson(response));
        shipment.setLastSyncedAt(now());

        clearOperation(shipment);

        return saveResponse(shipment);
    }

    // ==================== SYNC SHIPMENT ====================

    // Chuẩn bị thông tin tra cứu và xử lý thao tác bị gián đoạn.
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public ShipmentOperationContext prepareSync(
            UUID orderId, UUID shipmentId) {

        lockOrder(orderId);
        Shipment shipment = lockShipment(orderId, shipmentId);

        // 1. Cho phép đối soát thao tác đã bị treo quá thời gian chờ.
        if (shipment.getStatus() == ShipmentStatus.CREATING
                || shipment.getStatus() == ShipmentStatus.CANCELLING) {

            LocalDateTime startedAt = shipment.getOperationStartedAt();

            if (startedAt != null
                    && startedAt.plus(OPERATION_TIMEOUT).isAfter(now())) {
                throw conflict("Shipment operation is still processing");
            }

            shipment.setStatus(ShipmentStatus.RECONCILIATION_REQUIRED);
            shipment.setFailureReason("Shipment operation requires reconciliation");

            shipmentRepository.saveAndFlush(shipment);
        }

        // 2. Kiểm tra điều kiện tra cứu.
        shipmentPolicy.validateSync(shipment);

        return toOperationContext(shipment);
    }

    // Áp dụng kết quả đồng bộ GHN và ghi nhận bàn giao nếu đủ điều kiện.
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public ShipmentActionResponse applySyncResult(
            ShipmentOperationContext context, GhnOrderDetailResponse response) {

        // 1. Khóa đơn hàng và vận đơn theo thứ tự cố định.
        Order order = lockOrder(context.getOrderId());
        Shipment shipment = lockShipment(order.getId(), context.getShipmentId());

        // 2. Bỏ qua response cũ nếu vận đơn đã thay đổi trong lúc gọi GHN.
        if (!Objects.equals(shipment.getVersion(), context.getVersion()) ||
                shipment.getStatus() != context.getStatus() ||
                shipment.getPendingOperation() != context.getPendingOperation()) {
            return shipmentMapper.toActionResponse(shipment);
        }

        // 3. Kiểm tra response thuộc đúng vận đơn đang đồng bộ.
        validateSyncIdentity(shipment, response);

        ShipmentStatus current = shipment.getStatus();
        ShipmentStatus target = ghnShipmentStatusMapper.map(response.getStatus()).orElse(null);

        // 4. Lưu cảnh báo nếu GHN trả về trạng thái chưa được hỗ trợ.
        if (target == null) {
            shipment.setProviderStatus(response.getStatus());
            shipment.setProviderResponse(toJson(response));
            shipment.setLastSyncedAt(now());
            shipment.setFailureReason("Unknown GHN shipment status");
            if (current == ShipmentStatus.RECONCILIATION_REQUIRED) recordAttempt(shipment, "UNKNOWN_STATUS");
            return saveResponse(shipment);
        }

        // 5. Không cho phép trạng thái cũ ghi đè tiến trình vận chuyển.
        if (!canApplyStatus(shipment, target)) {
            shipment.setFailureReason("Conflicting GHN shipment status: " + response.getStatus());
            if (current == ShipmentStatus.RECONCILIATION_REQUIRED) recordAttempt(shipment, "CONFLICTING_STATUS");
            shipment.setLastSyncedAt(now());
            return saveResponse(shipment);
        }

        // 6. Cập nhật thông tin nhận diện và dữ liệu trả về từ GHN.
        shipment.setTrackingCode(response.getOrderCode());
        shipment.setProviderStatus(response.getStatus());
        shipment.setProviderResponse(toJson(response));
        shipment.setLastSyncedAt(now());

        if (response.getServiceTypeId() != null && response.getServiceTypeId() > 0) {
            shipment.setServiceTypeId(response.getServiceTypeId());
        }

        LocalDateTime expectedDeliveryAt = parseGhnDateTime(response.getLeadtime());

        if (expectedDeliveryAt != null) {
            shipment.setExpectedDeliveryAt(expectedDeliveryAt);
        }

        // 7. Giữ trạng thái đối soát nếu GHN chưa xác nhận kết quả hủy.
        if (shipment.getPendingOperation() == ShipmentOperation.CANCEL &&
                target != ShipmentStatus.CANCELLED && !target.isAfterPickup()) {

            shipment.setStatus(ShipmentStatus.RECONCILIATION_REQUIRED);
            shipment.setFailureReason("GHN cancellation has not been confirmed");
            recordAttempt(shipment, "CANCEL_NOT_CONFIRMED");
            return saveResponse(shipment);
        }

        // 8. Ghi nhận bàn giao và xuất kho trước khi cập nhật trạng thái Shipment.
        if (target.isAfterPickup() &&
                (order.getStatus() == OrderStatus.CONFIRMED ||
                        order.getStatus() == OrderStatus.SHIPPING)) {

            orderHandoverService.applyHandover(order, shipment, target);
        } else if (target.isAfterPickup() &&
                (order.getShippedAt() == null || shipment.getPickedUpAt() == null)) {

            throw conflict("Invalid order handover state");
        }

        // 9. Cập nhật trạng thái vận đơn sau khi xử lý nghiệp vụ thành công.
        shipment.setStatus(target);
        if (target == ShipmentStatus.DELIVERED) {
            orderDeliveryService.deliver(order, shipment);
        }

        if (target == ShipmentStatus.RETURNING || target == ShipmentStatus.RETURNED) {
            orderReturnService.syncReturn(order, shipment);
        }

        if (target == ShipmentStatus.CANCELLED && shipment.getCancelledAt() == null) {
            shipment.setCancelledAt(now());
        }

        // 10. Kết thúc thao tác và lưu toàn bộ dữ liệu trong cùng transaction.
        clearOperation(shipment);

        return saveResponse(shipment);
    }

    // Ghi nhận người xử lý trong cùng transaction với kết quả đối soát.
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public ShipmentActionResponse applyManualSyncResult(ShipmentOperationContext context,
                                                        GhnOrderDetailResponse response, String reason, String actor) {
        lockOrder(context.getOrderId());
        Shipment shipment = lockShipment(context.getOrderId(), context.getShipmentId());
        if (!matchesContext(shipment, context)) throw conflict("Shipment changed; refresh and retry");
        if (isBlank(actor) || isBlank(reason)) throw conflict("Resolution audit is required");
        applySyncResult(context, response);
        shipment.setReconciliationNote(normalizeReason(reason));
        shipment.setReconciliationResolvedBy(actor);
        if (shipment.getStatus() != ShipmentStatus.RECONCILIATION_REQUIRED)
            shipment.setReconciliationResolvedAt(now());
        return saveResponse(shipment);
    }

    // Ghi nhận yêu cầu tạo vận đơn đã bị GHN từ chối chắc chắn.
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public ShipmentActionResponse markCreateFailed(
            UUID orderId, UUID shipmentId, String reason) {

        lockOrder(orderId);
        Shipment shipment = lockShipment(orderId, shipmentId);

        // 1. Không ghi đè vận đơn đã được xử lý.
        if (shipment.getPendingOperation() != ShipmentOperation.CREATE
                || !isProcessingCreate(shipment.getStatus())) {

            return shipmentMapper.toActionResponse(shipment);
        }

        // 2. Không đánh dấu thất bại nếu đã có mã vận đơn.
        if (!isBlank(shipment.getTrackingCode())) {
            throw conflict("Shipment already has a tracking code");
        }

        // 3. Kết thúc thao tác tạo vận đơn thất bại.
        shipment.setStatus(ShipmentStatus.CREATE_FAILED);
        clearOperation(shipment);

        // 4. Lưu nguyên nhân để Admin kiểm tra và tạo lại.
        shipment.setFailureReason(normalizeReason(reason));

        return saveResponse(shipment);
    }

    // ==================== RECONCILIATION ====================

    // Lưu kết quả chưa xác định, không tự động tạo hoặc hủy lại.
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public ShipmentActionResponse markReconciliationRequired(
            UUID orderId, UUID shipmentId,
            ShipmentOperation operation, String reason) {

        lockOrder(orderId);
        Shipment shipment = lockShipment(orderId, shipmentId);

        boolean processing = operation == ShipmentOperation.CREATE
                ? isProcessingCreate(shipment.getStatus())
                : isProcessingCancel(shipment.getStatus());

        // Không ghi đè nếu thao tác đã được xử lý bởi transaction khác.
        if (!processing || shipment.getPendingOperation() != operation) {
            return shipmentMapper.toActionResponse(shipment);
        }

        shipment.setStatus(ShipmentStatus.RECONCILIATION_REQUIRED);
        shipment.setFailureReason(normalizeReason(reason));

        return saveResponse(shipment);
    }

    // Lưu lỗi trong transaction độc lập sau khi HTTP hoặc apply thất bại.
    @Transactional(isolation = Isolation.READ_COMMITTED, propagation =
            org.springframework.transaction.annotation.Propagation.REQUIRES_NEW)
    public ShipmentActionResponse recordSyncFailure(ShipmentOperationContext context, String category) {
        lockOrder(context.getOrderId());
        Shipment shipment = lockShipment(context.getOrderId(), context.getShipmentId());
        if (!matchesContext(shipment, context)) return shipmentMapper.toActionResponse(shipment);
        if (shipment.getStatus() != ShipmentStatus.RECONCILIATION_REQUIRED) {
            throw conflict("Shipment sync failed: " + category);
        }
        recordAttempt(shipment, category);
        return saveResponse(shipment);
    }

    private boolean matchesContext(Shipment shipment, ShipmentOperationContext context) {
        return Objects.equals(shipment.getVersion(), context.getVersion())
                && shipment.getStatus() == context.getStatus()
                && shipment.getPendingOperation() == context.getPendingOperation();
    }

    private void recordAttempt(Shipment shipment, String category) {
        int attempts = Math.min(5, shipment.getReconciliationAttempts() + 1);
        shipment.setReconciliationAttempts(attempts);
        shipment.setLastReconciliationAt(now());
        shipment.setLastReconciliationError(normalizeReason(category));
        shipment.setConsecutiveNotFound("NOT_FOUND".equals(category)
                ? Math.min(5, shipment.getConsecutiveNotFound() + 1) : 0);
        shipment.setManualReviewRequired(attempts >= 5);
        long[] delays = {1, 2, 5, 10, 15};
        shipment.setNextReconciliationAt(attempts >= 5 ? null : now().plusMinutes(delays[attempts - 1]));
    }

    // Chỉ gọi sau khi tra cứu Sandbox mới nhất trả NOT_FOUND và Admin xác minh độc lập.
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public ShipmentActionResponse confirmNotCreated(ShipmentOperationContext context, String reason, String actor) {
        Order order = lockOrder(context.getOrderId());
        Shipment shipment = lockShipment(order.getId(), context.getShipmentId());
        if (!matchesContext(shipment, context)
                || shipment.getStatus() != ShipmentStatus.RECONCILIATION_REQUIRED
                || shipment.getPendingOperation() != ShipmentOperation.CREATE
                || !isBlank(shipment.getTrackingCode())
                || shipment.getPickedUpAt() != null || shipment.getDeliveredAt() != null
                || shipment.getReturnedAt() != null || shipment.getCancelledAt() != null
                || order.getStatus() != OrderStatus.CONFIRMED || order.getShippedAt() != null
                || order.getDeliveredAt() != null || order.getCompletedAt() != null
                || order.getCancelledAt() != null
                || shipment.getConsecutiveNotFound() < 2
                || !"NOT_FOUND".equals(shipment.getLastReconciliationError())
                || isBlank(actor) || isBlank(reason)) {
            throw conflict("Shipment is not eligible for manual resolution");
        }
        shipment.setStatus(ShipmentStatus.CREATE_FAILED);
        clearOperation(shipment);
        shipment.setFailureReason("Sandbox creation absence manually confirmed");
        shipment.setReconciliationNote(normalizeReason(reason));
        shipment.setReconciliationResolvedBy(actor);
        shipment.setReconciliationResolvedAt(now());
        return saveResponse(shipment);
    }

    // ==================== QUERY SHIPMENT ====================

    @Transactional(readOnly = true)
    public ShipmentActionResponse getShipment(UUID orderId, UUID shipmentId) {
        Shipment shipment = shipmentRepository
                .findByIdAndOrder_Id(shipmentId, orderId)
                .orElseThrow(() -> notFound("Shipment not found"));

        return shipmentMapper.toActionResponse(shipment);
    }

    @Transactional(readOnly = true)
    public List<ShipmentActionResponse> getShipments(UUID orderId) {
        if (!orderRepository.existsById(orderId)) {
            throw notFound("Order not found");
        }

        return shipmentRepository.findByOrder_IdOrderByCreatedAtDesc(orderId)
                .stream()
                .map(shipmentMapper::toActionResponse)
                .toList();
    }

    // ==================== STATUS VALIDATION ====================

    // Xác thực mã vận đơn và mã yêu cầu nội bộ.
    private void validateSyncIdentity(
            Shipment shipment, GhnOrderDetailResponse response) {

        if (response == null || isBlank(response.getOrderCode())) {
            throw conflict("Invalid GHN shipment detail");
        }

        if (!isBlank(shipment.getTrackingCode())
                && !shipment.getTrackingCode().equals(response.getOrderCode())) {
            throw conflict("GHN tracking code does not match");
        }

        if (isBlank(shipment.getTrackingCode())
                && !Objects.equals(shipment.getClientOrderCode(),
                response.getClientOrderCode())) {
            throw conflict("GHN client order code does not match");
        }

        if (!isBlank(response.getClientOrderCode())
                && !Objects.equals(shipment.getClientOrderCode(),
                response.getClientOrderCode())) {
            throw conflict("GHN client order code does not match");
        }
    }

    // Kiểm tra trạng thái GHN mới có phù hợp với tiến trình vận chuyển.
    private boolean canApplyStatus(Shipment shipment, ShipmentStatus target) {

        ShipmentStatus current = shipment.getStatus();

        // 1. Không mở lại vận đơn đã kết thúc.
        if (current == ShipmentStatus.CANCELLED ||
                current == ShipmentStatus.CREATE_FAILED ||
                current == ShipmentStatus.RETURNED) {
            return current == target;
        }

        // 2. Không quay về trạng thái trước bàn giao khi đã nhận hàng.
        if ((shipment.getPickedUpAt() != null || current.isAfterPickup()) &&
                !target.isAfterPickup()) {
            return false;
        }

        // 3. Cho phép đồng bộ lại cùng trạng thái.
        if (current == target) return true;

        // 4. Chỉ chấp nhận hủy khi chưa có bằng chứng bàn giao.
        if (target == ShipmentStatus.CANCELLED) {
            return shipment.getPickedUpAt() == null && !current.isAfterPickup();
        }

        // 5. Kiểm tra tiến trình chuyển trạng thái.
        return switch (current) {

            case PENDING, RECONCILIATION_REQUIRED ->
                    target == ShipmentStatus.CREATED ||
                            target == ShipmentStatus.PICKING_UP ||
                            target.isAfterPickup();

            case CREATED ->
                    target == ShipmentStatus.PICKING_UP || target.isAfterPickup();

            case PICKING_UP ->
                    target == ShipmentStatus.CREATED || target.isAfterPickup();

            case PICKED_UP ->
                    target == ShipmentStatus.IN_TRANSIT ||
                            target == ShipmentStatus.DELIVERING ||
                            target == ShipmentStatus.DELIVERED ||
                            target == ShipmentStatus.DELIVERY_FAILED ||
                            target == ShipmentStatus.RETURNING ||
                            target == ShipmentStatus.RETURNED;

            case IN_TRANSIT ->
                    target == ShipmentStatus.DELIVERING ||
                            target == ShipmentStatus.DELIVERED ||
                            target == ShipmentStatus.DELIVERY_FAILED ||
                            target == ShipmentStatus.RETURNING ||
                            target == ShipmentStatus.RETURNED;

            case DELIVERING ->
                    target == ShipmentStatus.DELIVERED ||
                            target == ShipmentStatus.DELIVERY_FAILED ||
                            target == ShipmentStatus.RETURNING ||
                            target == ShipmentStatus.RETURNED;

            case DELIVERY_FAILED ->
                    target == ShipmentStatus.DELIVERING ||
                            target == ShipmentStatus.DELIVERED ||
                            target == ShipmentStatus.RETURNING ||
                            target == ShipmentStatus.RETURNED;

            case DELIVERED ->
                    target == ShipmentStatus.RETURNING ||
                            target == ShipmentStatus.RETURNED;

            case RETURNING ->
                    target == ShipmentStatus.RETURNED;

            default -> false;
        };
    }

    private boolean isAfterPickup(ShipmentStatus status) {
        return switch (status) {
            case PICKED_UP, IN_TRANSIT, DELIVERING, DELIVERED,
                 DELIVERY_FAILED, RETURNING, RETURNED -> true;
            default -> false;
        };
    }

    private boolean isProcessingCreate(ShipmentStatus status) {
        return status == ShipmentStatus.CREATING
                || status == ShipmentStatus.RECONCILIATION_REQUIRED;
    }

    private boolean isProcessingCancel(ShipmentStatus status) {
        return status == ShipmentStatus.CANCELLING
                || status == ShipmentStatus.RECONCILIATION_REQUIRED;
    }

    // ==================== PRIVATE HELPERS ====================

    private Order lockOrder(UUID orderId) {
        return orderRepository.findByIdForUpdate(orderId)
                .orElseThrow(() -> notFound("Order not found"));
    }

    private Shipment lockShipment(UUID orderId, UUID shipmentId) {
        Shipment shipment = shipmentRepository.findByIdForUpdate(shipmentId)
                .orElseThrow(() -> notFound("Shipment not found"));

        if (!Objects.equals(shipment.getOrder().getId(), orderId)) {
            throw notFound("Shipment not found");
        }

        return shipment;
    }

    private ShipmentActionResponse saveResponse(Shipment shipment) {
        shipmentRepository.saveAndFlush(shipment);
        return shipmentMapper.toActionResponse(shipment);
    }

    private ShipmentOperationContext toOperationContext(Shipment shipment) {
        return ShipmentOperationContext.builder()
                .orderId(shipment.getOrder().getId())
                .shipmentId(shipment.getId())
                .trackingCode(shipment.getTrackingCode())
                .clientOrderCode(shipment.getClientOrderCode())
                .status(shipment.getStatus())
                .pendingOperation(shipment.getPendingOperation())
                .operationStartedAt(shipment.getOperationStartedAt())
                .updatedAt(shipment.getUpdatedAt())
                .version(shipment.getVersion())
                .build();
    }

    private void clearOperation(Shipment shipment) {
        if (shipment.getReconciliationAttempts() > 0) shipment.setReconciliationResolvedAt(now());
        shipment.setNextReconciliationAt(null);
        shipment.setManualReviewRequired(false);
        shipment.setPendingOperation(null);
        shipment.setOperationStartedAt(null);
        shipment.setFailureReason(null);
    }

    private String toJson(Object value) {
        try {
            return objectMapper.writeValueAsString(value);
        } catch (JsonProcessingException e) {
            throw new IllegalStateException("Could not serialize shipment data", e);
        }
    }

    private LocalDateTime parseGhnDateTime(String value) {
        if (isBlank(value)) return null;

        try {
            return OffsetDateTime.parse(value)
                    .atZoneSameInstant(ZONE).toLocalDateTime();
        } catch (DateTimeParseException e) {
            return null;
        }
    }

    private String normalizeReason(String reason) {
        if (isBlank(reason)) return "GHN operation outcome is unknown";

        String value = reason.trim();
        return value.length() > 500 ? value.substring(0, 500) : value;
    }

    private LocalDateTime now() {
        return LocalDateTime.now(ZONE);
    }

    private boolean isBlank(String value) {
        return value == null || value.isBlank();
    }

    private ResponseStatusException notFound(String message) {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, message);
    }

    private ResponseStatusException conflict(String message) {
        return new ResponseStatusException(HttpStatus.CONFLICT, message);
    }
}