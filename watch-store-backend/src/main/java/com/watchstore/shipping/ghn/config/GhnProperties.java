package com.watchstore.shipping.ghn.config;

////đọc toàn bộ cấu hình GHN từ application.yaml.
import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.Duration;

@Getter
@Setter
@Component
@ConfigurationProperties(prefix = "ghn")
public class GhnProperties {

    private String baseUrl; //	Địa chỉ API GHN
    private String token;
    private Integer shopId;

    private Integer fromDistrictId;
    private String fromWardCode;

    private Duration connectTimeout = Duration.ofSeconds(5); //Thời gian tối đa chờ kết nối
    private Duration readTimeout = Duration.ofSeconds(10); //Thời gian tối đa chờ response
    private Packaging packaging = new Packaging(); //Cấu hình đóng gói sản phẩm

    private Shipment shipment = new Shipment();
    private ReturnWarehouse returnWarehouse = new ReturnWarehouse();

    @Getter
    @Setter
    public static class ReturnWarehouse {
        private String name;
        private String phone;
        private String address;
        private int serviceTypeId = 2;
    }

    private Mock mock = new Mock();

    // Cấu hình giả lập trạng thái GHN trong môi trường phát triển.
    @Getter
    @Setter
    public static class Mock {
        private boolean enabled = false;
        private String trackingCode;
        private String status = "ready_to_pick";
    }

    // Cấu hình tạo vận đơn GHN.
    @Getter
    @Setter
    public static class Shipment {

        private int paymentTypeId = 1;
        private String requiredNote = "CHOXEMHANGKHONGTHU";
        private long maxCodAmount = 50000000;
    }

    // Cấu hình đóng gói sản phẩm đồng hồ.
    @Getter
    @Setter
    public static class Packaging {

        private int unitWeight = 400;
        private int baseWeight = 100;

        private int length = 20;
        private int width = 15;
        private int unitHeight = 10;

        private int maxWeight = 5000;
        private int maxHeight = 50;

        private BigDecimal maxInsuranceValue = BigDecimal.valueOf(5000000);
    }
}
