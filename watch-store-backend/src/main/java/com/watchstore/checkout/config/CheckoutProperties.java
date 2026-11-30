package com.watchstore.checkout.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

import java.time.Duration;

@Getter
@Setter
@Component
@ConfigurationProperties(prefix = "checkout")
public class CheckoutProperties {
    private Duration quoteTtl = Duration.ofMinutes(15);
}