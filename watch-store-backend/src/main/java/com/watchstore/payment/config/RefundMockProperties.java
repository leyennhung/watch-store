package com.watchstore.payment.config;

import com.watchstore.payment.enums.RefundMockScenario;
import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;

@Getter
@Setter
@Component
@Profile("refund-demo & !prod & !production")
@ConfigurationProperties(prefix = "payment.refund.mock")
public class RefundMockProperties {

    private RefundMockScenario scenario = RefundMockScenario.ERROR_99;
}