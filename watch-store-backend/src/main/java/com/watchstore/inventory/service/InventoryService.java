package com.watchstore.inventory.service;

import com.watchstore.category.dto.response.CategoryResponse;
import com.watchstore.inventory.dto.request.StockReceiptRequest;
import com.watchstore.inventory.dto.request.StockReceiptVariantRequest;
import com.watchstore.inventory.dto.response.InventoryProductDetailResponse;
import com.watchstore.inventory.dto.response.InventoryProductResponse;
import com.watchstore.inventory.dto.response.InventoryVariantResponse;
import com.watchstore.inventory.entity.InventoryTransaction;
import com.watchstore.inventory.entity.StockReceipt;
import com.watchstore.inventory.entity.StockReceiptLine;
import com.watchstore.inventory.entity.StockReceiptSerial;
import com.watchstore.inventory.entity.StockReceiptStatus;
import com.watchstore.inventory.repository.StockReceiptRepository;
import com.watchstore.inventory.entity.InventoryTransactionType;
import com.watchstore.inventory.repository.InventoryProductProjection;
import com.watchstore.inventory.repository.InventoryQueryRepository;
import com.watchstore.inventory.repository.InventoryTransactionRepository;
import com.watchstore.order.entity.Order;
import com.watchstore.order.entity.OrderItem;
import com.watchstore.order.entity.OrderItemSerial;
import com.watchstore.order.enums.OrderStatus;
import com.watchstore.order.repository.OrderRepository;
import com.watchstore.order.repository.OrderItemRepository;
import com.watchstore.order.repository.OrderItemSerialRepository;
import com.watchstore.order.service.OrderSerialPolicy;
import com.watchstore.product.dto.response.PageResponse;
import com.watchstore.product.dto.response.VariantAttributeResponse;
import com.watchstore.product.entity.Product;
import com.watchstore.product.entity.ProductVariant;
import com.watchstore.product.entity.SerialNumber;
import com.watchstore.product.enums.ImageType;
import com.watchstore.product.enums.ProductStatus;
import com.watchstore.product.enums.SerialNumberStatus;
import com.watchstore.product.repository.ProductRepository;
import com.watchstore.product.repository.ProductVariantRepository;
import com.watchstore.product.repository.SerialNumberRepository;
import com.watchstore.inventory.dto.response.StockReceiptSupplierOption;
import com.watchstore.supplier.entity.Supplier;
import com.watchstore.supplier.entity.SupplierStatus;
import com.watchstore.supplier.repository.SupplierRepository;
import com.watchstore.user.entity.User;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.transaction.annotation.Propagation;

import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.*;

@Service
@RequiredArgsConstructor
public class InventoryService {
    private final ProductVariantRepository productVariantRepository;
    private final SerialNumberRepository serialNumberRepository;
    private final InventoryTransactionRepository inventoryTransactionRepository;
    private final ProductRepository productRepository;
    private final InventoryQueryRepository inventoryQueryRepository;
    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final OrderItemSerialRepository orderItemSerialRepository;
    private final OrderSerialPolicy orderSerialPolicy;

    private final StockReceiptRepository stockReceiptRepository;
    private final SupplierRepository supplierRepository;

    @Transactional(readOnly = true)
    public List<StockReceiptSupplierOption> getReceiptSuppliers() {
        return supplierRepository.findByStatusOrderByNameAscIdAsc(SupplierStatus.ACTIVE)
                .stream()
                .map(supplier -> new StockReceiptSupplierOption(supplier.getId(), supplier.getCode(), supplier.getName()))
                .toList();
    }

    // NHẬP KHO
    @Transactional
    public StockReceipt receiveStock(StockReceiptRequest request, User actor) {
        if (request == null || request.getVariants() == null || request.getVariants().isEmpty()) {
            throw badRequest("Stock receipt variants are required");
        }
        String reason = normalizeReason(request.getNote());
        Set<String> serials = new HashSet<>();
        Set<String> uniqueSerials = new HashSet<>();
        Set<Long> variantIds = new TreeSet<>();

        // 1. Kiểm tra variant và serial trong toàn bộ yêu cầu nhập.
        for (StockReceiptVariantRequest item : request.getVariants()) {
            if (item == null || item.getVariantId() == null || item.getVariantId() <= 0) {
                throw badRequest("Invalid variant ID");
            }
            if (!variantIds.add(item.getVariantId())) {
                throw badRequest("Duplicate variant: " + item.getVariantId());
            }
            if (item.getSerialNumbers() == null || item.getSerialNumbers().isEmpty()) {
                throw badRequest("Serial numbers are required");
            }
            for (String raw : item.getSerialNumbers()) {
                if (raw == null || raw.isBlank() || raw.trim().length() > 100) {
                    throw badRequest("Invalid serial number");
                }
                if (!uniqueSerials.add(raw.trim().toUpperCase(Locale.ROOT))) {
                    throw badRequest("Duplicate serial number: " + raw.trim());
                }
                serials.add(raw.trim());
            }
        }

        // 2. Khóa variant theo ID tăng dần, kiểm tra serial đã tồn tại.
        Map<Long, ProductVariant> variants = lockVariants(variantIds);
        if (serialNumberRepository.existsBySerialNumberIn(serials)) {
            throw conflict("One or more serial numbers already exist");
        }

        Supplier supplier = null;
        if (request.getSupplierId() != null) {
            supplier = supplierRepository.findByIdAndStatus(request.getSupplierId(), SupplierStatus.ACTIVE)
                    .orElseThrow(() -> conflict("Nhà cung cấp không còn hoạt động hoặc không tồn tại"));
        }

        StockReceipt receipt = stockReceiptRepository.save(StockReceipt.builder()
                .receiptCode("PN-" + UUID.randomUUID().toString().replace("-", "").toUpperCase(Locale.ROOT))
                .supplier(supplier)
                .supplierName(supplier == null ? normalizeReason(request.getSupplierName()) : supplier.getName())
                .reference(normalizeReason(request.getReference()))
                .note(reason)
                .operatorName(actor == null ? null : actor.getFullName())
                .status(StockReceiptStatus.COMPLETED)
                .completedAt(LocalDateTime.now())
                .build());

        // Lưu chi tiết phiếu, serial vật lý và giao dịch IMPORT trong cùng transaction.
        for (StockReceiptVariantRequest item : request.getVariants()) {
            ProductVariant variant = variants.get(item.getVariantId());
            List<SerialNumber> numbers = item.getSerialNumbers().stream()
                    .map(String::trim)
                    .map(serial -> SerialNumber.builder().variant(variant)
                            .serialNumber(serial).status(SerialNumberStatus.IN_STOCK).build())
                    .toList();
            serialNumberRepository.saveAll(numbers);
            StockReceiptLine line = StockReceiptLine.builder()
                    .variant(variant)
                    .productName(variant.getProduct().getName())
                    .sku(variant.getSku())
                    .quantity(numbers.size())
                    .unitCost(item.getUnitCost())
                    .build();
            numbers.forEach(number -> line.addSerial(StockReceiptSerial.builder()
                    .serialNumber(number.getSerialNumber()).build()));
            receipt.addLine(line);
            changeStock(variant, null, InventoryTransactionType.IMPORT, numbers.size(), actor, reason)
                    .setReceipt(receipt);
        }
        return receipt;
    }

    // TRUY VẤN TỒN KHO
    @Transactional(readOnly = true)
    public PageResponse<InventoryProductResponse> getInventoryProducts(Pageable pageable) {
        // 1. Lấy trang sản phẩm và tổng tồn kho theo projection.
        Page<InventoryProductProjection> page = productVariantRepository.findInventoryProducts(ImageType.MAIN, pageable);
        List<Long> ids = page.getContent().stream().map(InventoryProductProjection::getId).toList();
        Map<Long, List<CategoryResponse>> categories = new HashMap<>();

        // 2. Lấy category theo lô để tránh truy vấn từng sản phẩm.
        if (!ids.isEmpty()) {
            for (Product product : inventoryQueryRepository.findProductsWithCategories(ids)) {
                categories.put(product.getId(), product.getCategories().stream()
                        .map(c -> CategoryResponse.builder().id(c.getId()).name(c.getName()).slug(c.getSlug()).build())
                        .toList());
            }
        }

        // 3. Mapping DTO và thông tin phân trang.
        List<InventoryProductResponse> content = page.getContent().stream()
                .map(p -> InventoryProductResponse.builder()
                        .id(p.getId()).name(p.getName()).slug(p.getSlug())
                        .brandName(p.getBrandName()).brandSlug(p.getBrandSlug())
                        .categories(categories.getOrDefault(p.getId(), List.of()))
                        .imageUrl(p.getImageUrl()).minOriginalPrice(p.getMinOriginalPrice())
                        .minSalePrice(p.getMinSalePrice()).status(p.getStatus())
                        .totalVariants(p.getTotalVariants()).totalStock(p.getTotalStock())
                        .totalReserved(p.getTotalReserved()).totalAvailable(p.getTotalAvailable()).build())
                .toList();
        return PageResponse.<InventoryProductResponse>builder().data(content)
                .page(page.getNumber()).size(page.getSize()).totalElements(page.getTotalElements()).build();
    }

    @Transactional(readOnly = true)
    public InventoryProductDetailResponse getProductInventory(Long productId) {
        // 1. Kiểm tra sản phẩm và lấy danh sách variant.
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> notFound("Product not found"));
        List<InventoryVariantResponse> variants = productVariantRepository.findAllByProduct_IdOrderByIdAsc(productId)
                .stream().map(this::mapInventoryVariant).toList();

        // 2. Tổng hợp số lượng và trả chi tiết tồn kho.
        long stock = variants.stream().mapToLong(InventoryVariantResponse::getStockQuantity).sum();
        long reserved = variants.stream().mapToLong(InventoryVariantResponse::getReservedQuantity).sum();
        long available = variants.stream().mapToLong(InventoryVariantResponse::getAvailableQuantity).sum();
        return InventoryProductDetailResponse.builder().productId(productId).productName(product.getName())
                .totalStock(stock).totalReserved(reserved).totalAvailable(available).variants(variants).build();
    }

    private InventoryVariantResponse mapInventoryVariant(ProductVariant variant) {
        return InventoryVariantResponse.builder().variantId(variant.getId()).sku(variant.getSku())
                .originalPrice(variant.getOriginalPrice()).salePrice(variant.getSalePrice())
                .stockQuantity(Objects.requireNonNullElse(variant.getStockQuantity(), 0))
                .reservedQuantity(Objects.requireNonNullElse(variant.getReservedQuantity(), 0))
                .availableQuantity(variant.getAvailableQuantity())
                .status(variant.getStatus() == null ? null : variant.getStatus().name())
                .attributes(variant.getAttributeAssignments().stream()
                        .map(a -> VariantAttributeResponse.builder().attributeName(a.getAttribute().getName())
                                .attributeValue(a.getAttributeValue().getValue()).build()).toList()).build();
    }

    // NGHIỆP VỤ ĐƠN HÀNG
    @Transactional
    public void reserveStock(UUID orderId, User actor) {
        // 1. Khóa đơn và toàn bộ variant trước khi giữ hàng.
        Order order = lockOrder(orderId);
        validateOrderStatus(order, OrderStatus.PENDING_PAYMENT, OrderStatus.PENDING_CONFIRMATION);
        List<OrderItem> items = getOrderItems(orderId);
        Map<Long, ProductVariant> variants = lockOrderVariants(items);

        // 2. Kiểm tra lịch sử, trạng thái bán và số lượng khả dụng.
        for (OrderItem item : items) {
            ProductVariant variant = variants.get(item.getVariant().getId());
            int quantity = item.getQuantity();
            validateQuantity(quantity);
            StockBalance balance = getStockBalance(orderId, variant.getId());
            if (balance.reserved() == quantity && balance.remainingReserved() == quantity) continue;
            if (!balance.equals(new StockBalance(0, 0, 0, 0))) {
                throw conflict("Invalid reservation history: " + variant.getSku());
            }
            if (variant.getProduct().getStatus() != ProductStatus.ACTIVE || variant.getStatus() != ProductStatus.ACTIVE) {
                throw conflict("Product is unavailable: " + variant.getSku());
            }
            // 3. Tăng reserved, không giảm stock và chưa gán serial.
            changeStock(variant, order, InventoryTransactionType.RESERVE, quantity, actor,
                    "Giữ hàng cho đơn " + order.getOrderCode());
        }
    }

    // Kiểm tra đơn hàng đã giữ đủ tồn kho trước khi xác nhận.
    @Transactional(propagation = Propagation.MANDATORY)
    public void validateReservedStock(UUID orderId) {

        // 1. Khóa đơn hàng và các variant theo thứ tự ID.
        Order order = lockOrder(orderId);
        validateOrderStatus(order, OrderStatus.PENDING_CONFIRMATION);

        List<OrderItem> items = getOrderItems(orderId);
        Map<Long, ProductVariant> variants = lockOrderVariants(items);

        // 2. Tổng hợp số lượng cần giữ theo từng variant.
        Map<Long, Long> quantities = new HashMap<>();

        for (OrderItem item : items) {
            validateQuantity(item.getQuantity());
            quantities.merge(item.getVariant().getId(), item.getQuantity().longValue(), Long::sum);
        }

        // 3. Kiểm tra lịch sử giữ hàng và tồn kho thực tế.
        for (Map.Entry<Long, Long> entry : quantities.entrySet()) {
            Long variantId = entry.getKey();
            long quantity = entry.getValue();
            ProductVariant variant = variants.get(variantId);
            StockBalance balance = getStockBalance(orderId, variantId);
            validateStockState(variant.getStockQuantity(), variant.getReservedQuantity());

            if (balance.reserved() != quantity || balance.remainingReserved() != quantity ||
                    balance.released() != 0 || balance.sold() != 0 || balance.returned() != 0 ||
                    variant.getReservedQuantity() < quantity) {
                throw conflict("Invalid reserved stock for variant: " + variant.getSku());
            }
        }
    }

    @Transactional
    public void assignSerials(Long orderItemId, List<Long> serialIds, User actor) {
        // 1. Chuẩn hóa ID và khóa đơn hàng trước khi phân bổ serial.
        List<Long> ids = normalizeSerialIds(serialIds);
        OrderItem item = getOrderItem(orderItemId);
        Order order = lockOrder(item.getOrder().getId());

        orderSerialPolicy.validateOrder(order);
        orderSerialPolicy.validatePayment(order);
        orderSerialPolicy.validateOrderItem(order.getId(), item);

        // 2. Khóa variant và kiểm tra số lượng giữ hàng của chính đơn.
        Long variantId = item.getVariant().getId();
        ProductVariant variant = lockVariant(variantId);
        validateStockState(variant.getStockQuantity(), variant.getReservedQuantity());

        StockBalance balance = getStockBalance(order.getId(), variantId);

        if (balance.reserved() != item.getQuantity() ||
                balance.remainingReserved() != item.getQuantity() ||
                balance.released() != 0 || balance.sold() != 0 ||
                balance.returned() != 0 ||
                variant.getReservedQuantity() < item.getQuantity()) {
            throw conflict("Invalid order item reservation");
        }

        // 3. Lấy serial đang gán và loại bỏ các ID đã thuộc dòng hàng.
        Map<Long, OrderItemSerial> active = assignmentMap(
                orderItemSerialRepository.findByOrderItem_IdAndReleasedAtIsNull(orderItemId));

        List<Long> newIds = ids.stream()
                .filter(id -> !active.containsKey(id)).toList();

        orderSerialPolicy.validateAssignmentQuantity(item, active.size(), newIds.size());

        // 4. Khóa và kiểm tra toàn bộ serial được yêu cầu.
        Map<Long, SerialNumber> lockedSerials = new LinkedHashMap<>();

        for (Long id : ids) {
            SerialNumber serial = lockSerial(id);

            if (active.containsKey(id)) {
                orderSerialPolicy.validateReleasableSerial(item, serial);
            } else {
                boolean assigned = orderItemSerialRepository
                        .existsBySerialNumber_IdAndReleasedAtIsNull(id);

                orderSerialPolicy.validateAssignableSerial(item, serial, assigned);
                lockedSerials.put(id, serial);
            }
        }

        // 5. Gán serial mới, giữ nguyên số lượng stock và reserved.
        for (SerialNumber serial : lockedSerials.values()) {
            serial.setStatus(SerialNumberStatus.RESERVED);

            orderItemSerialRepository.save(OrderItemSerial.builder()
                    .orderItem(item)
                    .serialNumber(serial)
                    .variantId(variantId)
                    .assignedBy(actor)
                    .build());
        }
    }

    @Transactional
    public void releaseSerials(Long orderItemId, List<Long> serialIds, User actor, String reason) {
        // 1. Chuẩn hóa dữ liệu và khóa đơn hàng.
        List<Long> ids = normalizeSerialIds(serialIds);
        String normalized = normalizeReason(reason);

        OrderItem item = getOrderItem(orderItemId);
        Order order = lockOrder(item.getOrder().getId());

        orderSerialPolicy.validateOrder(order);
        orderSerialPolicy.validateOrderItem(order.getId(), item);

        // 2. Khóa variant trước khi thao tác serial.
        lockVariant(item.getVariant().getId());

        Map<Long, OrderItemSerial> active = assignmentMap(
                orderItemSerialRepository.findByOrderItem_IdAndReleasedAtIsNull(orderItemId));

        Map<Long, SerialNumber> lockedSerials = new LinkedHashMap<>();

        // 3. Kiểm tra toàn bộ serial đang được gán cho dòng hàng.
        for (Long id : ids) {
            OrderItemSerial assignment = active.get(id);

            if (assignment == null) {
                throw badRequest("Serial is not assigned to this order item");
            }

            SerialNumber serial = lockSerial(id);
            orderSerialPolicy.validateReleasableSerial(item, serial);

            if (!Objects.equals(assignment.getVariantId(), item.getVariant().getId())) {
                throw conflict("Invalid serial assignment variant");
            }

            lockedSerials.put(id, serial);
        }

        // 4. Thu hồi serial và đóng liên kết, không xóa lịch sử.
        LocalDateTime now = LocalDateTime.now(java.time.ZoneId.of("Asia/Ho_Chi_Minh"));

        lockedSerials.forEach((id, serial) -> {
            serial.setStatus(SerialNumberStatus.IN_STOCK);

            OrderItemSerial assignment = active.get(id);
            assignment.setReleasedAt(now);
            assignment.setReleaseReason(normalized);
            assignment.setReleasedBy(actor);
        });

        // Không giảm reserved vì đơn hàng vẫn đang giữ sản phẩm.
    }

    @Transactional
    public void releaseStock(UUID orderId, User actor, String reason) {
        // 1. Khóa đơn và variant khi hủy hoặc hết hạn thanh toán.
        Order order = lockOrder(orderId);

        validateOrderStatus(order,
                OrderStatus.PENDING_PAYMENT,
                OrderStatus.PENDING_CONFIRMATION,
                OrderStatus.CONFIRMED,
                OrderStatus.CANCELLED,
                OrderStatus.EXPIRED);

        String normalized = normalizeReason(reason);
        List<OrderItem> items = getOrderItems(orderId);
        Map<Long, ProductVariant> variants = lockOrderVariants(items);
        Map<Long, StockBalance> balances = new HashMap<>();

        // 2. Kiểm tra đơn đã giữ hàng và chưa xuất kho.
        for (OrderItem item : items) {
            Long id = item.getVariant().getId();
            StockBalance balance = getStockBalance(orderId, id);

            if (balance.sold() != 0 || balance.reserved() != item.getQuantity()) {
                throw conflict("Invalid order reservation history");
            }

            balances.put(id, balance);
        }

        // 3. Giải phóng serial và lưu lịch sử người thực hiện.
        for (OrderItemSerial assignment : activeOrderAssignments(orderId)) {
            releaseSerialAssignment(assignment, actor, normalized);
        }

        // 4. Chỉ giảm phần reserved còn lại của chính đơn hàng.
        for (OrderItem item : items) {
            Long id = item.getVariant().getId();
            long remaining = balances.get(id).remainingReserved();

            if (remaining > 0) {
                changeStock(variants.get(id), order,
                        InventoryTransactionType.RELEASE,
                        Math.toIntExact(remaining), actor, normalized);
            }
        }
    }

    // Xuất kho khi đơn hàng thực sự được bàn giao cho đơn vị vận chuyển.
    @Transactional(propagation = Propagation.MANDATORY)
    public void deductReservedStock(UUID orderId, User actor) {

        // 1. Khóa đơn hàng và toàn bộ variant theo thứ tự ID.
        Order order = lockOrder(orderId);
        validateOrderStatus(order, OrderStatus.CONFIRMED, OrderStatus.SHIPPING);

        List<OrderItem> items = getOrderItems(orderId);
        Map<Long, ProductVariant> variants = lockOrderVariants(items);
        Map<Long, StockBalance> balances = new HashMap<>();

        boolean alreadySold = true;

        // 2. Kiểm tra tồn kho và lịch sử xuất hàng của từng variant.
        for (OrderItem item : items) {
            Long variantId = item.getVariant().getId();
            ProductVariant variant = variants.get(variantId);
            int quantity = item.getQuantity();

            validateQuantity(quantity);
            validateStockState(variant.getStockQuantity(), variant.getReservedQuantity());

            StockBalance balance = getStockBalance(orderId, variantId);
            balances.put(variantId, balance);

            if (balance.reserved() != quantity || balance.sold() != quantity ||
                    balance.remainingReserved() != 0 || balance.released() != 0 ||
                    balance.returned() != 0) {
                alreadySold = false;
            }
        }

        // 3. Kiểm tra toàn bộ serial đang được liên kết với đơn hàng.
        List<OrderItemSerial> assignments = activeOrderAssignments(orderId);
        Map<Long, Long> counts = new HashMap<>();
        Set<Long> serialIds = new HashSet<>();
        Map<Long, SerialNumber> lockedSerials = new LinkedHashMap<>();

        for (OrderItemSerial assignment : assignments) {
            OrderItem item = assignment.getOrderItem();
            Long variantId = item.getVariant().getId();
            Long serialId = assignment.getSerialNumber().getId();

            if (!serialIds.add(serialId)) {
                throw conflict("Duplicate assigned serial: " + serialId);
            }

            SerialNumber serial = lockSerial(serialId);
            SerialNumberStatus expected = alreadySold
                    ? SerialNumberStatus.SOLD : SerialNumberStatus.RESERVED;

            if (serial.getStatus() != expected ||
                    !Objects.equals(serial.getVariant().getId(), variantId) ||
                    !Objects.equals(assignment.getVariantId(), variantId)) {
                throw conflict("Invalid assigned serial: " + serial.getSerialNumber());
            }

            counts.merge(item.getId(), 1L, Long::sum);
            lockedSerials.put(serialId, serial);
        }

        // 4. Kiểm tra số lượng serial của từng dòng sản phẩm.
        for (OrderItem item : items) {
            if (counts.getOrDefault(item.getId(), 0L) != item.getQuantity().longValue()) {
                throw conflict("Invalid assigned serial quantity: " + item.getId());
            }
        }

        // 5. Không xuất kho lần nữa nếu đơn đã được xuất đầy đủ.
        if (alreadySold) return;

        validateOrderStatus(order, OrderStatus.CONFIRMED);

        // 6. Kiểm tra toàn bộ reservation trước khi thay đổi dữ liệu.
        for (OrderItem item : items) {
            Long variantId = item.getVariant().getId();
            ProductVariant variant = variants.get(variantId);
            StockBalance balance = balances.get(variantId);
            int quantity = item.getQuantity();

            if (balance.reserved() != quantity || balance.remainingReserved() != quantity ||
                    balance.sold() != 0 || balance.released() != 0 || balance.returned() != 0 ||
                    variant.getStockQuantity() < quantity ||
                    variant.getReservedQuantity() < quantity) {
                throw conflict("Invalid reserved stock: " + variant.getSku());
            }
        }

        // 7. Chuyển serial sang SOLD, chưa kích hoạt bảo hành.
        LocalDateTime now = LocalDateTime.now(ZoneId.of("Asia/Ho_Chi_Minh"));

        for (SerialNumber serial : lockedSerials.values()) {
            serial.setStatus(SerialNumberStatus.SOLD);
            serial.setSoldAt(now);
        }

        // 8. Giảm stock, reserved và ghi lịch sử giao dịch SALE.
        for (OrderItem item : items) {
            changeStock(variants.get(item.getVariant().getId()), order,
                    InventoryTransactionType.SALE, item.getQuantity(), actor,
                    "Xuất hàng cho đơn " + order.getOrderCode());
        }
    }

    @Transactional(propagation = Propagation.MANDATORY)
    public void returnStock(UUID orderId, Map<Long, com.watchstore.order.enums.ReturnDisposition> dispositions, User actor, String reason) {
        // 1. Khóa đơn và variant sau khi xác nhận hàng trả đủ điều kiện bán lại.
        List<Long> ids = normalizeSerialIds(new ArrayList<>(dispositions.keySet()));
        String normalized = normalizeReason(reason);

        Order order = lockOrder(orderId);
        validateOrderStatus(order, OrderStatus.RETURNING);

        Map<Long, ProductVariant> variants = lockOrderVariants(getOrderItems(orderId));
        Map<Long, OrderItemSerial> active = assignmentMap(activeOrderAssignments(orderId));
        Map<Long, Integer> quantities = new TreeMap<>();
        Map<Long, Integer> restock = new TreeMap<>();
        if (!active.keySet().equals(dispositions.keySet())) throw conflict("Full return requires every sold serial");
        Map<Long, SerialNumber> locked = new LinkedHashMap<>();

        // 2. Kiểm tra serial thuộc đơn hàng, đúng variant và đã xuất bán.
        for (Long id : ids) {
            OrderItemSerial assignment = active.get(id);

            if (assignment == null) {
                throw conflict("Serial is not actively assigned to this order: " + id);
            }

            SerialNumber serial = lockSerial(id);

            if (serial.getStatus() != SerialNumberStatus.SOLD &&
                    serial.getStatus() != SerialNumberStatus.RETURNED) {
                throw conflict("Serial cannot be returned: " + serial.getSerialNumber());
            }

            Long variantId = assignment.getVariantId();

            if (!variants.containsKey(variantId) ||
                    !Objects.equals(serial.getVariant().getId(), variantId)) {
                throw conflict("Invalid returned serial variant");
            }

            locked.put(id, serial);
            quantities.merge(variantId, 1, Integer::sum);
            if (dispositions.get(id) == null) throw badRequest("Missing return disposition");
            if (dispositions.get(id) == com.watchstore.order.enums.ReturnDisposition.RESTOCK) restock.merge(variantId, 1, Integer::sum);
        }

        // 3. Kiểm tra số lượng nhập trả không vượt quá số lượng đã bán còn lại.
        for (var entry : quantities.entrySet()) {
            if (getStockBalance(orderId, entry.getKey()).remainingSold() != entry.getValue()) {
                throw conflict("Return quantity exceeds sold quantity");
            }
        }

        // 4. Khôi phục serial về kho và kết thúc liên kết với đơn hàng cũ.
        LocalDateTime now = LocalDateTime.now(ZoneId.of("Asia/Ho_Chi_Minh"));

        for (Long id : ids) {
            SerialNumber serial = locked.get(id);
            OrderItemSerial assignment = active.get(id);

            // Khôi phục trạng thái có thể bán.
            serial.setStatus(switch (dispositions.get(id)) {
                case RESTOCK -> SerialNumberStatus.IN_STOCK;
                case DAMAGED -> SerialNumberStatus.DAMAGED;
                case REPAIR -> SerialNumberStatus.REPAIR;
            });
            assignment.setReturnDisposition(dispositions.get(id));
            if (assignment.getWarrantyStartDate() != null || assignment.getWarrantyEndDate() != null) assignment.setWarrantyRevokedAt(now);

            // Xóa thông tin bán hàng và bảo hành hiện tại.
            serial.setSoldAt(null);
            serial.setWarrantyStartDate(null);
            serial.setWarrantyEndDate(null);

            // Đóng liên kết cũ và lưu lịch sử người thực hiện.
            assignment.setReleasedAt(now);
            assignment.setReleaseReason(normalized);
            assignment.setReleasedBy(actor);
        }

        // 5. Cộng tồn kho theo variant, giữ nguyên reserved và ghi lịch sử RETURN.
        restock.forEach((id, quantity) ->
                changeStock(variants.get(id), order,
                        InventoryTransactionType.RETURN,
                        quantity, actor, normalized));
    }

    // CẬP NHẬT VÀ LỊCH SỬ KHO

    private InventoryTransaction changeStock(ProductVariant variant, Order order, InventoryTransactionType type, int quantity, User actor, String reason) {
        validateQuantity(quantity);
        int stock = variant.getStockQuantity();
        int reserved = variant.getReservedQuantity();
        validateStockState(stock, reserved);
        int stockAfter = stock;
        int reservedAfter = reserved;

        // Tính số lượng mới theo loại giao dịch; kiểm tra trước khi cập nhật entity.
        switch (type) {
            case IMPORT, RETURN -> stockAfter = Math.addExact(stock, quantity);
            case RESERVE -> {
                if (stock - reserved < quantity) throw conflict("Insufficient stock: " + variant.getSku());
                reservedAfter = reserved + quantity;
            }
            case RELEASE -> reservedAfter = reserved - quantity;
            case SALE -> {
                stockAfter = stock - quantity;
                reservedAfter = reserved - quantity;
            }
            default -> throw new IllegalArgumentException("Unsupported inventory transaction: " + type);
        }
        validateStockState(stockAfter, reservedAfter);
        variant.setStockQuantity(stockAfter);
        variant.setReservedQuantity(reservedAfter);
        return inventoryTransactionRepository.save(InventoryTransaction.builder().variant(variant).order(order)
                .type(type).quantity(quantity).stockBefore(stock).stockAfter(stockAfter)
                .reservedBefore(reserved).reservedAfter(reservedAfter).actorUser(actor)
                .reason(normalizeReason(reason)).build());
    }

    private StockBalance getStockBalance(UUID orderId, Long variantId) {
        // Tổng hợp lịch sử của chính đơn và variant, không dùng reserved toàn kho để suy ra quyền giữ hàng.
        long reserved = 0, released = 0, sold = 0, returned = 0;
        for (InventoryTransaction transaction : inventoryTransactionRepository.findByOrder_IdAndVariant_Id(orderId, variantId)) {
            int quantity = transaction.getQuantity();
            if (quantity <= 0) throw conflict("Invalid inventory transaction quantity");
            switch (transaction.getType()) {
                case RESERVE -> reserved += quantity;
                case RELEASE -> released += quantity;
                case SALE -> sold += quantity;
                case RETURN -> returned += quantity;
                default -> { }
            }
        }
        StockBalance balance = new StockBalance(reserved, released, sold, returned);
        if (balance.remainingReserved() < 0 || balance.remainingSold() < 0) {
            throw conflict("Invalid inventory transaction history");
        }
        return balance;
    }

    private record StockBalance(long reserved, long released, long sold, long returned) {
        long remainingReserved() { return reserved - released - sold; }
        long remainingSold() { return sold - returned; }
    }

    //LOCK VÀ SERIAL HELPERS

    private Order lockOrder(UUID id) {
        return orderRepository.findByIdForUpdate(id).orElseThrow(() -> notFound("Order not found"));
    }

    private ProductVariant lockVariant(Long id) {
        return productVariantRepository.findByIdForUpdate(id).orElseThrow(() -> notFound("Product variant not found: " + id));
    }

    private SerialNumber lockSerial(Long id) {
        return serialNumberRepository.findByIdForUpdate(id).orElseThrow(() -> notFound("Serial number not found: " + id));
    }

    private Map<Long, ProductVariant> lockVariants(Collection<Long> ids) {
        Map<Long, ProductVariant> variants = new LinkedHashMap<>();
        for (Long id : new TreeSet<>(ids)) variants.put(id, lockVariant(id));
        return variants;
    }

    private Map<Long, ProductVariant> lockOrderVariants(List<OrderItem> items) {
        return lockVariants(items.stream().map(item -> item.getVariant().getId()).toList());
    }

    private OrderItem getOrderItem(Long id) {
        return orderItemRepository.findById(id).orElseThrow(() -> notFound("Order item not found"));
    }

    private List<OrderItem> getOrderItems(UUID orderId) {
        List<OrderItem> items = orderItemRepository.findByOrder_IdOrderByIdAsc(orderId);
        if (items.isEmpty()) throw conflict("Order does not contain any items");
        return items;
    }

    private List<OrderItemSerial> activeOrderAssignments(UUID orderId) {
        return orderItemSerialRepository.findByOrderItem_Order_IdAndReleasedAtIsNull(orderId).stream()
                .sorted(Comparator.comparing(a -> a.getSerialNumber().getId())).toList();
    }

    private Map<Long, OrderItemSerial> assignmentMap(List<OrderItemSerial> assignments) {
        Map<Long, OrderItemSerial> result = new HashMap<>();
        for (OrderItemSerial assignment : assignments) result.put(assignment.getSerialNumber().getId(), assignment);
        return result;
    }

    // Giải phóng serial đã giữ và lưu lịch sử người thực hiện.
    private void releaseSerialAssignment(OrderItemSerial assignment, User actor, String reason) {
        // 1. Khóa và kiểm tra trạng thái serial.
        SerialNumber serial = lockSerial(assignment.getSerialNumber().getId());

        if (serial.getStatus() != SerialNumberStatus.RESERVED) {
            throw conflict("Only reserved serial numbers can be released");
        }

        // 2. Đưa serial trở lại kho có thể bán.
        serial.setStatus(SerialNumberStatus.IN_STOCK);

        // 3. Kết thúc liên kết và lưu thông tin giải phóng.
        assignment.setReleasedAt(LocalDateTime.now());
        assignment.setReleaseReason(normalizeReason(reason));
        assignment.setReleasedBy(actor);
    }

    // Kiểm tra tồn kho và serial trước khi tạo vận đơn.
    @Transactional(propagation = Propagation.MANDATORY)
    public void validateShipmentReadiness(UUID orderId) {

        // 1. Khóa đơn hàng và kiểm tra trạng thái.
        Order order = lockOrder(orderId);
        validateOrderStatus(order, OrderStatus.CONFIRMED);

        // 2. Lấy danh sách sản phẩm và khóa variant theo thứ tự ID.
        List<OrderItem> items = getOrderItems(orderId);
        Map<Long, ProductVariant> variants = lockOrderVariants(items);

        // 3. Kiểm tra reservation của từng dòng sản phẩm.
        for (OrderItem item : items) {
            validateQuantity(item.getQuantity());

            Long variantId = item.getVariant().getId();
            ProductVariant variant = variants.get(variantId);
            int quantity = item.getQuantity();

            validateStockState(
                    variant.getStockQuantity(),
                    variant.getReservedQuantity());

            StockBalance balance = getStockBalance(orderId, variantId);

            if (balance.reserved() != quantity
                    || balance.remainingReserved() != quantity
                    || balance.released() != 0
                    || balance.sold() != 0
                    || balance.returned() != 0
                    || variant.getReservedQuantity() < quantity) {

                throw conflict("Invalid reserved stock for variant: "
                        + variant.getSku());
            }
        }

        // 4. Lấy toàn bộ serial đang phân bổ theo thứ tự ID.
        List<OrderItemSerial> assignments = activeOrderAssignments(orderId);
        Map<Long, Long> assignedCounts = new HashMap<>();
        Set<Long> serialIds = new HashSet<>();

        // 5. Khóa và kiểm tra trạng thái từng serial.
        for (OrderItemSerial assignment : assignments) {
            OrderItem item = assignment.getOrderItem();
            SerialNumber serial = lockSerial(
                    assignment.getSerialNumber().getId());

            Long variantId = item.getVariant().getId();

            if (!serialIds.add(serial.getId())
                    || serial.getStatus() != SerialNumberStatus.RESERVED
                    || !Objects.equals(serial.getVariant().getId(), variantId)
                    || !Objects.equals(assignment.getVariantId(), variantId)) {

                throw conflict("Invalid assigned serial: "
                        + serial.getSerialNumber());
            }

            assignedCounts.merge(item.getId(), 1L, Long::sum);
        }

        // 6. Kiểm tra mỗi dòng sản phẩm đã được gán đủ serial.
        for (OrderItem item : items) {
            if (assignedCounts.getOrDefault(item.getId(), 0L)
                    != item.getQuantity().longValue()) {

                throw conflict("Invalid assigned serial quantity for order item: "
                        + item.getId());
            }
        }

        // Chỉ kiểm tra dữ liệu, không thay đổi tồn kho hoặc serial.
    }

    // VALIDATION

    private void validateQuantity(Integer quantity) {
        if (quantity == null || quantity <= 0) throw badRequest("Quantity must be greater than zero");
    }

    private void validateStockState(int stock, int reserved) {
        if (stock < 0 || reserved < 0 || reserved > stock) throw conflict("Invalid stock state");
    }

    private void validateOrderStatus(Order order, OrderStatus... allowed) {
        if (!Arrays.asList(allowed).contains(order.getStatus())) throw conflict("Invalid order status: " + order.getStatus());
    }

    private List<Long> normalizeSerialIds(List<Long> ids) {
        if (ids == null || ids.isEmpty()) throw badRequest("Serial numbers are required");
        Set<Long> unique = new TreeSet<>();
        for (Long id : ids) {
            if (id == null || id <= 0) throw badRequest("Invalid serial number ID");
            if (!unique.add(id)) throw badRequest("Duplicate serial number ID: " + id);
        }
        return new ArrayList<>(unique);
    }

    private String normalizeReason(String reason) {
        if (reason == null || reason.isBlank()) return null;
        String value = reason.trim();
        if (value.length() > 255) throw badRequest("Reason must not exceed 255 characters");
        return value;
    }

    private ResponseStatusException badRequest(String message) { return new ResponseStatusException(HttpStatus.BAD_REQUEST, message); }
    private ResponseStatusException conflict(String message) { return new ResponseStatusException(HttpStatus.CONFLICT, message); }
    private ResponseStatusException notFound(String message) { return new ResponseStatusException(HttpStatus.NOT_FOUND, message); }
}
