package com.watchstore.report.service;

import com.watchstore.category.entity.Category;
import com.watchstore.product.entity.Product;
import com.watchstore.product.entity.ProductImage;
import com.watchstore.product.enums.ImageType;
import com.watchstore.report.dto.response.RevenueReportResponse.CostStatus;
import com.watchstore.report.repository.RevenueReportRepository;
import com.watchstore.report.repository.RevenueSalesLine;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class RevenueReportServiceTest {
    private final RevenueReportRepository repository = mock(RevenueReportRepository.class);
    private final RevenueReportService service = new RevenueReportService(repository);
    private final LocalDate day = LocalDate.of(2026, 12, 6);

    @Test
    void allocatesDiscountAndRefundWithoutCountingAnOrderTwice() {
        RevenueSalesLine first = line(1, "100", "100", 1, "40");
        RevenueSalesLine second = line(2, "200", "300", 1, "80");
        when(repository.findLines(day.atStartOfDay(), day.plusDays(2).atStartOfDay(), null, null))
                .thenReturn(List.of(first, second));

        Product catalogProduct = Product.builder()
                .id(10L).slug("dong-ho")
                .categories(Set.of(Category.builder().name("Đồng hồ nam").build()))
                .images(Set.of(ProductImage.builder().id(1L).type(ImageType.MAIN).sortOrder(0)
                        .url("https://example.com/main.jpg").build()))
                .build();
        when(repository.findTopProductDetails(List.of(10L))).thenReturn(List.of(catalogProduct));

        var report = service.getReport(day, day.plusDays(1), null, null);

        assertThat(report.getSummary().getCompletedOrders()).isEqualTo(1);
        assertThat(report.getSummary().getNetRevenue()).isEqualByComparingTo("189");
        assertThat(report.getSummary().getGrossProfit()).isEqualByComparingTo("69");
        assertThat(report.getByPaymentMethod().getFirst().getCollectedAmount()).isEqualByComparingTo("300");
        assertThat(report.getTopProducts()).hasSize(2).allSatisfy(row -> {
            assertThat(row.getProductSlug()).isEqualTo("dong-ho");
            assertThat(row.getImageUrl()).isEqualTo("https://example.com/main.jpg");
            assertThat(row.getBrandName()).isEqualTo("Thương hiệu");
            assertThat(row.getCategoryNames()).containsExactly("Đồng hồ nam");
        });
        assertThat(report.getTrend()).hasSize(2);
        assertThat(report.getTrend().getLast().getNetRevenue()).isEqualByComparingTo("0");
    }

    @Test
    void filteredLineKeepsItsOrderShareAndReportsMissingCost() {
        RevenueSalesLine selected = line(2, "200", "300", 0, "0");
        when(repository.findLines(day.atStartOfDay(), day.plusDays(1).atStartOfDay(), 1L, null))
                .thenReturn(List.of(selected));

        var report = service.getReport(day, day, 1L, null);

        assertThat(report.getSummary().getNetRevenue()).isEqualByComparingTo("126");
        assertThat(report.getSummary().getMissingCostUnits()).isEqualTo(1);
        assertThat(report.getSummary().getCostStatus()).isEqualTo(CostStatus.INCOMPLETE);
        assertThat(report.getSummary().getGrossProfit()).isNull();
        assertThat(report.getByPaymentMethod().getFirst().getCollectedAmount()).isEqualByComparingTo("200");
    }

    private RevenueSalesLine line(long variantId, String subtotal, String runningSubtotal, int pricedUnits, String receiptCost) {
        RevenueSalesLine line = mock(RevenueSalesLine.class);
        when(line.getOrderId()).thenReturn("order-1");
        when(line.getCompletedAt()).thenReturn(day.atTime(10, 0));
        when(line.getPaymentMethod()).thenReturn("VNPAY");
        when(line.getDiscount()).thenReturn(new BigDecimal("30"));
        when(line.getOrderTotal()).thenReturn(new BigDecimal("300"));
        when(line.getCollected()).thenReturn(new BigDecimal("300"));
        when(line.getRefunded()).thenReturn(new BigDecimal("90"));
        when(line.getVariantId()).thenReturn(variantId);
        when(line.getProductId()).thenReturn(10L);
        when(line.getProductName()).thenReturn("Đồng hồ");
        when(line.getSku()).thenReturn("SKU-" + variantId);
        when(line.getQuantity()).thenReturn(1);
        when(line.getSubtotal()).thenReturn(new BigDecimal(subtotal));
        when(line.getOrderSubtotal()).thenReturn(new BigDecimal("300"));
        when(line.getRunningSubtotal()).thenReturn(new BigDecimal(runningSubtotal));
        when(line.getBrandId()).thenReturn(1L);
        when(line.getBrandName()).thenReturn("Thương hiệu");
        when(line.getAverageCost()).thenReturn(BigDecimal.ZERO);
        when(line.getPricedUnits()).thenReturn(pricedUnits);
        when(line.getReceiptCost()).thenReturn(new BigDecimal(receiptCost));
        return line;
    }
}
