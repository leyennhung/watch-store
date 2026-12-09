package com.watchstore.shipping.ghn.service;

import com.watchstore.shipping.ghn.config.GhnProperties;
import com.watchstore.shipping.ghn.dto.internal.GhnPackageInfo;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.math.RoundingMode;

@Service
@RequiredArgsConstructor
public class GhnPackageService {

    private final GhnProperties properties;

    // Tính khối lượng, kích thước và giá trị khai báo của kiện hàng.
    public GhnPackageInfo calculate(int quantity, BigDecimal subtotal) {

        if (quantity <= 0 || subtotal == null || subtotal.signum() < 0) {
            throw new IllegalArgumentException("Invalid package information");
        }

        GhnProperties.Packaging config = properties.getPackaging();

        // 1. Kiểm tra cấu hình đóng gói.
        validateConfig(config);

        // 2. Tính khối lượng và chiều cao theo số lượng đồng hồ.
        long weight = (long) config.getBaseWeight() + (long) config.getUnitWeight() * quantity;
        long height = (long) config.getUnitHeight() * quantity;

        // 3. Kiểm tra giới hạn đóng gói một kiện hàng.
        if (weight > config.getMaxWeight() || height > config.getMaxHeight()) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Order exceeds supported package size");
        }

        // 4. Tính giá trị khai báo theo giới hạn cấu hình.
        long insuranceValue = subtotal.min(config.getMaxInsuranceValue())
                .setScale(0, RoundingMode.HALF_UP)
                .longValueExact();

        return GhnPackageInfo.builder()
                .weight(Math.toIntExact(weight))
                .length(config.getLength())
                .width(config.getWidth())
                .height(Math.toIntExact(height))
                .insuranceValue(insuranceValue)
                .build();
    }

    // Kiểm tra các thông số cấu hình đóng gói hợp lệ.
    private void validateConfig(GhnProperties.Packaging config) {
        if (config == null ||
                config.getUnitWeight() <= 0 || config.getBaseWeight() < 0 ||
                config.getLength() <= 0 || config.getWidth() <= 0 ||
                config.getUnitHeight() <= 0 || config.getMaxWeight() <= 0 ||
                config.getMaxHeight() <= 0 ||
                config.getMaxInsuranceValue() == null ||
                config.getMaxInsuranceValue().signum() < 0) {
            throw new IllegalStateException("Invalid GHN packaging configuration");
        }
    }
}