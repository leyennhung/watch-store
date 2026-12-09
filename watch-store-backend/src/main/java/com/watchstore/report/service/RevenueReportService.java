package com.watchstore.report.service;

import com.watchstore.category.entity.Category;
import com.watchstore.product.entity.Product;
import com.watchstore.product.entity.ProductImage;
import com.watchstore.product.enums.ImageType;
import com.watchstore.report.dto.response.RevenueReportResponse;
import com.watchstore.report.dto.response.RevenueReportResponse.BrandRevenue;
import com.watchstore.report.dto.response.RevenueReportResponse.CostStatus;
import com.watchstore.report.dto.response.RevenueReportResponse.PaymentBreakdown;
import com.watchstore.report.dto.response.RevenueReportResponse.Summary;
import com.watchstore.report.dto.response.RevenueReportResponse.TopProduct;
import com.watchstore.report.dto.response.RevenueReportResponse.TrendPoint;
import com.watchstore.report.repository.RevenueReportRepository;
import com.watchstore.report.repository.RevenueSalesLine;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.temporal.ChronoUnit;
import java.util.Comparator;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;
import java.util.TreeMap;

@Service
@RequiredArgsConstructor
public class RevenueReportService {
    private static final ZoneId REPORT_ZONE = ZoneId.of("Asia/Ho_Chi_Minh");
    private static final BigDecimal ZERO = BigDecimal.ZERO;
    private static final int TOP_LIMIT = 10;

    private final RevenueReportRepository repository;

    // Tổng hợp số liệu cho cả trang theo kỳ báo cáo và bộ lọc.
    @Transactional(readOnly = true)
    public RevenueReportResponse getReport(LocalDate from, LocalDate to, Long brandId, Long categoryId) {
        LocalDate end = to == null ? LocalDate.now(REPORT_ZONE) : to;
        LocalDate start = from == null ? end.minusDays(29) : from;
        long days = ChronoUnit.DAYS.between(start, end) + 1;
        if (days < 1 || days > 366 || start.getYear() < 1000 || end.getYear() >= 9999) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Khoảng báo cáo phải từ 1 đến 366 ngày.");
        }
        if ((brandId != null && brandId <= 0) || (categoryId != null && categoryId <= 0)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Mã thương hiệu và danh mục phải lớn hơn 0.");
        }

        boolean monthly = days > 90;
        var orders = new HashSet<String>();
        var total = new Totals();
        var trend = new TreeMap<LocalDate, Totals>();
        for (LocalDate date = bucket(start, monthly); !date.isAfter(end);
             date = monthly ? date.plusMonths(1) : date.plusDays(1)) {
            trend.put(date, new Totals());
        }

        var brands = new HashMap<Long, BrandRevenue>();
        var methods = new TreeMap<String, BigDecimal>();
        var products = new HashMap<Long, ProductTotals>();

        for (RevenueSalesLine line : repository.findLines(start.atStartOfDay(), end.plusDays(1).atStartOfDay(), brandId, categoryId)) {
            boolean firstLineForOrder = orders.add(line.getOrderId());
            BigDecimal net = netRevenue(line);
            LineCost cost = lineCost(line);
            total.add(net, cost);
            trend.get(bucket(line.getCompletedAt().toLocalDate(), monthly)).add(net, cost);

            brands.compute(line.getBrandId(), (id, previous) -> BrandRevenue.builder()
                    .brandId(id).brandName(line.getBrandName())
                    .netRevenue(net.add(previous == null ? ZERO : previous.getNetRevenue()))
                    .build());

            BigDecimal cash = allocate(line.getCollected(), line);
            if (line.getOrderSubtotal().signum() == 0 && firstLineForOrder && brandId == null && categoryId == null) {
                cash = line.getCollected();
            }
            methods.merge(line.getPaymentMethod(), cash, BigDecimal::add);

            ProductTotals product = products.computeIfAbsent(line.getVariantId(), id -> new ProductTotals());
            product.line = line; // Dùng tên trên dòng đơn gần nhất.
            product.quantity += line.getQuantity();
            product.totals.add(net, cost);
        }

        return RevenueReportResponse.builder()
                .from(start).to(end).currency("VND").granularity(monthly ? "MONTH" : "DAY")
                .summary(Summary.builder().netRevenue(total.revenue).costOfGoodsSold(total.cost())
                        .grossProfit(total.profit()).completedOrders(orders.size())
                        .missingCostUnits(total.missingUnits).costStatus(total.status()).build())
                .trend(trend.entrySet().stream().map(entry -> toTrend(entry.getKey(), entry.getValue())).toList())
                .byBrand(brands.values().stream()
                        .sorted(Comparator.comparing(BrandRevenue::getNetRevenue).reversed().thenComparing(BrandRevenue::getBrandId))
                        .toList())
                .byPaymentMethod(methods.entrySet().stream().filter(entry -> entry.getValue().signum() > 0)
                        .map(entry -> PaymentBreakdown.builder().paymentMethod(entry.getKey())
                                .collectedAmount(entry.getValue()).build()).toList())
                .topProducts(buildTopProducts(products))
                .build();
    }

    // Tính tiền hàng sau giảm giá và hoàn tiền.
    private BigDecimal netRevenue(RevenueSalesLine line) {
        BigDecimal merchandise = line.getOrderSubtotal().subtract(line.getDiscount()).max(ZERO);
        BigDecimal merchandiseRefund = line.getOrderTotal().signum() > 0
                ? line.getRefunded().max(ZERO).multiply(merchandise).divide(line.getOrderTotal(), 2, RoundingMode.HALF_UP)
                : ZERO;
        return allocate(merchandise.subtract(merchandiseRefund.min(merchandise)), line);
    }

    // Phân bổ tiền theo tỷ trọng từng dòng, giữ phần lẻ nhất quán khi lọc.
    private BigDecimal allocate(BigDecimal amount, RevenueSalesLine line) {
        if (line.getOrderSubtotal().signum() <= 0) return ZERO;

        BigDecimal before = line.getRunningSubtotal().subtract(line.getSubtotal());
        return amount.multiply(line.getRunningSubtotal()).divide(line.getOrderSubtotal(), 2, RoundingMode.HALF_UP)
                .subtract(amount.multiply(before).divide(line.getOrderSubtotal(), 2, RoundingMode.HALF_UP));
    }

    // Ưu tiên giá vốn theo serial, sau đó dùng giá vốn bình quân nếu có.
    private LineCost lineCost(RevenueSalesLine line) {
        int unpriced = line.getQuantity() - line.getPricedUnits();
        if (unpriced < 0) return new LineCost(ZERO, line.getQuantity(), false);
        if (unpriced == 0) return new LineCost(line.getReceiptCost(), 0, false);
        if (line.getAverageCost() != null && line.getAverageCost().signum() > 0) {
            return new LineCost(line.getReceiptCost().add(line.getAverageCost().multiply(BigDecimal.valueOf(unpriced))), 0, true);
        }
        return new LineCost(line.getReceiptCost(), unpriced, false);
    }

    // Xác định mốc ngày hoặc tháng trên biểu đồ.
    private LocalDate bucket(LocalDate date, boolean monthly) {
        return monthly ? date.withDayOfMonth(1) : date;
    }

    // Chuyển số liệu của một kỳ thành điểm biểu đồ.
    private TrendPoint toTrend(LocalDate date, Totals totals) {
        return TrendPoint.builder().date(date).netRevenue(totals.revenue).costOfGoodsSold(totals.cost())
                .grossProfit(totals.profit()).costStatus(totals.status()).build();
    }

    // Xếp hạng SKU rồi lấy thông tin sản phẩm trong một lượt truy vấn.
    private List<TopProduct> buildTopProducts(Map<Long, ProductTotals> products) {
        List<ProductTotals> ranked = products.values().stream()
                .sorted(Comparator.comparingLong((ProductTotals p) -> p.quantity).reversed()
                        .thenComparing(p -> p.totals.revenue, Comparator.reverseOrder())
                        .thenComparingLong(p -> p.line.getVariantId()))
                .limit(TOP_LIMIT)
                .toList();
        if (ranked.isEmpty()) return List.of();

        List<Long> productIds = ranked.stream().map(p -> p.line.getProductId()).distinct().toList();
        Map<Long, Product> details = repository.findTopProductDetails(productIds).stream()
                .collect(Collectors.toMap(Product::getId, Function.identity()));
        return ranked.stream()
                .map(row -> toTopProduct(row, details.get(row.line.getProductId())))
                .toList();
    }

    // Chuyển số liệu của một phiên bản thành dòng trong bảng bán chạy.
    private TopProduct toTopProduct(ProductTotals product, Product catalogProduct) {
        RevenueSalesLine line = product.line;
        List<String> categories = catalogProduct == null ? List.of() : catalogProduct.getCategories().stream()
                .map(Category::getName).distinct().sorted().toList();
        return TopProduct.builder().variantId(line.getVariantId()).productName(line.getProductName())
                .productSlug(catalogProduct == null ? line.getProductSlug() : catalogProduct.getSlug())
                .imageUrl(resolveProductImage(catalogProduct, line.getImageUrl()))
                .brandName(line.getBrandName()).categoryNames(categories)
                .sku(line.getSku()).quantitySold(product.quantity).netRevenue(product.totals.revenue)
                .costOfGoodsSold(product.totals.cost()).grossProfit(product.totals.profit())
                .costStatus(product.totals.status()).build();
    }

    // Ưu tiên ảnh chính hiện tại, sau đó dùng ảnh lưu trên dòng đơn.
    private String resolveProductImage(Product product, String orderImage) {
        if (product == null) return orderImage;
        return product.getImages().stream()
                .filter(image -> image.getType() == ImageType.MAIN)
                .min(Comparator.comparing(ProductImage::getSortOrder).thenComparing(ProductImage::getId))
                .map(ProductImage::getUrl)
                .orElse(orderImage);
    }

    private record LineCost(BigDecimal amount, int missingUnits, boolean estimated) {
    }

    private static final class ProductTotals {
        private final Totals totals = new Totals();
        private RevenueSalesLine line;
        private long quantity;
    }

    private static final class Totals {
        private BigDecimal revenue = ZERO;
        private BigDecimal knownCost = ZERO;
        private long missingUnits;
        private boolean estimated;

        // Cộng doanh thu, giá vốn và số lượng thiếu giá vốn.
        private void add(BigDecimal net, LineCost cost) {
            revenue = revenue.add(net);
            knownCost = knownCost.add(cost.amount());
            missingUnits += cost.missingUnits();
            estimated |= cost.estimated();
        }

        // Trả giá vốn khi đã có đủ dữ liệu cho mọi sản phẩm.
        private BigDecimal cost() {
            return missingUnits > 0 ? null : knownCost;
        }

        // Tính lợi nhuận gộp khi đã có đủ giá vốn.
        private BigDecimal profit() {
            return missingUnits > 0 ? null : revenue.subtract(knownCost);
        }

        // Cho biết độ đầy đủ của dữ liệu giá vốn.
        private CostStatus status() {
            if (missingUnits > 0) return CostStatus.INCOMPLETE;
            return estimated ? CostStatus.ESTIMATED : CostStatus.KNOWN;
        }
    }
}
