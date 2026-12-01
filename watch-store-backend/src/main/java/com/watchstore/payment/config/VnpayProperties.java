package com.watchstore.payment.config;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;
import org.springframework.validation.annotation.Validated;

import java.time.Duration;

@Getter
@Setter
@Component
@Validated
@ConfigurationProperties(prefix = "vnpay")
public class VnpayProperties {

    @NotBlank
    private String payUrl;

    @NotBlank
    private String returnUrl;

    @NotBlank
    private String tmnCode;

    @NotBlank
    private String secretKey;

    @NotBlank
    private String frontendResultUrl;

    @NotBlank
    private String vnpApiUrl;

    private String version = "2.1.0";
    private String command = "pay";
    private String currency = "VND";
    private String locale = "vn";
    private String orderType = "other";

    private String queryIpAddress = "127.0.0.1";
    private Duration connectTimeout = Duration.ofSeconds(5);
    private Duration readTimeout = Duration.ofSeconds(10);

    // Chỉ cho phép Return URL cập nhật thanh toán khi được bật.
    private boolean processReturnEnabled = false;
}