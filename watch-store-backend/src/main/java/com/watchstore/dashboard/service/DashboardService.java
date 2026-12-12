package com.watchstore.dashboard.service;

import com.watchstore.dashboard.dto.response.DashboardOverviewResponse;
import com.watchstore.dashboard.dto.response.DashboardOverviewResponse.LatestProduct;
import com.watchstore.dashboard.dto.response.DashboardOverviewResponse.OrderStatusTotal;
import com.watchstore.dashboard.dto.response.DashboardOverviewResponse.OrderTrendPoint;
import com.watchstore.dashboard.dto.response.DashboardOverviewResponse.RecentOrder;
import com.watchstore.dashboard.dto.response.DashboardOverviewResponse.StockAlert;
import com.watchstore.dashboard.dto.response.DashboardOverviewResponse.Summary;
import com.watchstore.dashboard.dto.response.DashboardOverviewResponse.TopProduct;
import com.watchstore.dashboard.dto.response.DashboardOverviewResponse.WorkQueue;
import com.watchstore.dashboard.repository.DashboardRepository;
import com.watchstore.dashboard.repository.DashboardRepository.OverviewCounts;
import com.watchstore.order.enums.OrderStatus;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.temporal.ChronoUnit;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DashboardService {
    private static final ZoneId STORE_ZONE = ZoneId.of("Asia/Ho_Chi_Minh");
    private static final int DEFAULT_DAYS = 7;
    private static final int MAX_DAYS = 366;

    private final DashboardRepository repository;

    // Tổng hợp các khối Dashboard, bộ lọc ngày chỉ áp dụng cho hai biểu đồ.
    @Transactional(readOnly = true)
    public DashboardOverviewResponse getOverview(LocalDate from, LocalDate to, boolean canReadOrders) {
        LocalDate today = LocalDate.now(STORE_ZONE);
        LocalDate end = to == null ? today : to;
        if (end.getYear() < 1000 || end.isAfter(today)) {
            throw invalidRange();
        }
        LocalDate start = from == null ? end.minusDays(DEFAULT_DAYS - 1L) : from;
        long days = ChronoUnit.DAYS.between(start, end) + 1;
        if (days < 1 || days > MAX_DAYS || start.getYear() < 1000) {
            throw invalidRange();
        }

        LocalDateTime tomorrow = today.plusDays(1).atStartOfDay();
        LocalDateTime until = end.plusDays(1).atStartOfDay();
        OverviewCounts counts = repository.findOverviewCounts(today.minusDays(1).atStartOfDay(),
                today.atStartOfDay(), tomorrow);

        return DashboardOverviewResponse.builder()
                .from(start)
                .to(end)
                .asOfDate(today)
                .summary(toSummary(counts))
                .orderTrend(getOrderTrend(start, end, until))
                .orderStatuses(getOrderStatuses(start.atStartOfDay(), until))
                .workQueue(new WorkQueue(counts.getAwaitingConfirmation(), counts.getAwaitingDispatch(),
                        counts.getPendingReceipts(), counts.getRefundsToHandle()))
                .topProducts(repository.findTopProducts(today.minusDays(DEFAULT_DAYS - 1L).atStartOfDay(), tomorrow)
                        .stream().map(this::toTopProduct).toList())
                .stockAlerts(repository.findStockAlerts().stream().map(this::toStockAlert).toList())
                .recentOrders(canReadOrders
                        ? repository.findRecentOrders().stream().map(this::toRecentOrder).toList()
                        : List.of())
                .latestProducts(repository.findLatestProducts().stream().map(this::toLatestProduct).toList())
                .build();
    }

    // Điền 0 vào những ngày chưa phát sinh đơn để biểu đồ có đủ mốc.
    private List<OrderTrendPoint> getOrderTrend(LocalDate start, LocalDate end, LocalDateTime until) {
        Map<LocalDate, DashboardRepository.OrderActivity> byDate = repository.findOrderActivity(start.atStartOfDay(), until)
                .stream().collect(Collectors.toMap(DashboardRepository.OrderActivity::getDay, Function.identity()));
        return start.datesUntil(end.plusDays(1)).map(date -> {
            var activity = byDate.get(date);
            return activity == null ? new OrderTrendPoint(date, 0, 0)
                    : new OrderTrendPoint(date, activity.getNewOrders(), activity.getCompletedOrders());
        }).toList();
    }

    // thứ tự trạng thái
    private List<OrderStatusTotal> getOrderStatuses(LocalDateTime start, LocalDateTime until) {
        Map<String, Long> counts = repository.findOrderStatusCounts(start, until).stream()
                .collect(Collectors.toMap(DashboardRepository.OrderStatusCount::getStatus,
                        DashboardRepository.OrderStatusCount::getTotal));
        return Arrays.stream(OrderStatus.values())
                .filter(status -> counts.containsKey(status.name()))
                .map(status -> new OrderStatusTotal(status.name(), counts.get(status.name())))
                .toList();
    }

    // Tính chênh lệch so với hôm qua và tổng đơn đang chờ xử lý.
    private Summary toSummary(OverviewCounts counts) {
        return Summary.builder()
                .ordersToday(counts.getOrdersToday())
                .ordersYesterday(counts.getOrdersYesterday())
                .ordersChange(counts.getOrdersToday() - counts.getOrdersYesterday())
                .pendingOrders(counts.getAwaitingConfirmation() + counts.getAwaitingDispatch())
                .totalProducts(counts.getTotalProducts())
                .totalVariants(counts.getTotalVariants())
                .availableStock(counts.getAvailableStock())
                .stockAlertCount(counts.getStockAlertCount())
                .build();
    }

    // mapper kết quả truy vấn thành một dòng sản phẩm bán chạy.
    private TopProduct toTopProduct(DashboardRepository.TopProductRow row) {
        return TopProduct.builder().variantId(row.getVariantId()).productName(row.getProductName())
                .productSlug(row.getProductSlug()).sku(row.getSku()).quantitySold(row.getQuantitySold())
                .imageUrl(row.getImageUrl()).build();
    }

    // Phân biệt SKU hết hàng và SKU còn hàng nhưng chạm ngưỡng.
    private StockAlert toStockAlert(DashboardRepository.StockAlertRow row) {
        return StockAlert.builder().variantId(row.getVariantId()).productName(row.getProductName())
                .sku(row.getSku()).stockQuantity(row.getStockQuantity()).reservedQuantity(row.getReservedQuantity())
                .availableQuantity(row.getAvailableQuantity()).minStock(row.getMinStock())
                .status(row.getAvailableQuantity() == 0 ? "OUT" : "LOW").build();
    }

    // Chỉ trả các trường cần hiển thị ở bảng đơn gần đây.
    private RecentOrder toRecentOrder(DashboardRepository.RecentOrderRow row) {
        return RecentOrder.builder().orderId(row.getOrderId()).orderCode(row.getOrderCode())
                .customerName(row.getCustomerName()).createdAt(row.getCreatedAt())
                .paymentMethod(row.getPaymentMethod()).status(row.getStatus()).build();
    }

    // mapperthông tin sản phẩm mới tạo sang dữ liệu bảng.
    private LatestProduct toLatestProduct(DashboardRepository.LatestProductRow row) {
        return LatestProduct.builder().productId(row.getProductId()).productName(row.getProductName())
                .productSlug(row.getProductSlug()).createdAt(row.getCreatedAt()).status(row.getStatus())
                .brandName(row.getBrandName()).imageUrl(row.getImageUrl()).build();
    }

    // thông báo cho các khoảng ngày báo cáo không hợp lệ.
    private ResponseStatusException invalidRange() {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST,
                "Khoảng thống kê phải từ 1 đến 366 ngày và không vượt quá hôm nay.");
    }
}
