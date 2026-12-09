package com.watchstore.shipping.config;

import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.core.env.Environment;

@Slf4j
@Configuration
@EnableScheduling
@Profile("(dev | test) & !prod")
@ConditionalOnProperty(prefix = "ghn.sync", name = "enabled", havingValue = "true")
public class GhnSchedulingConfig {

    @Bean
    public ApplicationRunner ghnAutomationDebug(Environment env) {
        return args -> {
            log.info("========== GHN AUTOMATION CONFIG ==========");

            log.info("Active profiles: {}",
                    String.join(", ", env.getActiveProfiles()));

            log.info("Sync enabled: {}",
                    env.getProperty("ghn.sync.enabled"));

            log.info("Fixed delay: {}",
                    env.getProperty("ghn.sync.fixed-delay-ms"));

            log.info("Initial delay: {}",
                    env.getProperty("ghn.sync.initial-delay-ms"));

            log.info("Batch size: {}",
                    env.getProperty("ghn.sync.batch-size"));

            log.info("Mock enabled: {}",
                    env.getProperty("GHN_MOCK_ENABLED"));

            log.info("Mock tracking code: {}",
                    env.getProperty("GHN_MOCK_TRACKING_CODE"));

            log.info("Mock status: {}",
                    env.getProperty("GHN_MOCK_STATUS"));

            log.info("===========================================");
        };
    }
}
