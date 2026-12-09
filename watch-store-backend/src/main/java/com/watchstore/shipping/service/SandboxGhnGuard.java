package com.watchstore.shipping.service;

import com.watchstore.shipping.ghn.config.GhnProperties;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;
import java.net.URI;

@Component
@Profile("(dev | test) & !prod")
@RequiredArgsConstructor
public class SandboxGhnGuard {
    private final GhnProperties properties;

    public void validate() {
        URI uri = URI.create(properties.getBaseUrl());
        if (!"https".equalsIgnoreCase(uri.getScheme())
                || !"dev-online-gateway.ghn.vn".equalsIgnoreCase(uri.getHost())
                || uri.getUserInfo() != null || (uri.getPort() != -1 && uri.getPort() != 443)) {
            throw new IllegalStateException("GHN automation requires Sandbox URL");
        }
    }
}
