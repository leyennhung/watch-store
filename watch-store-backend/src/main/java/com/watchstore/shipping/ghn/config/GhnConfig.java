package com.watchstore.shipping.ghn.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.web.client.RestClient;

@Configuration
public class GhnConfig {

    // Khởi tạo (Bean RestClient) HTTP client dùng riêng cho GHN.
    @Bean
    public RestClient ghnRestClient(RestClient.Builder builder, GhnProperties properties) {

        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(properties.getConnectTimeout());
        factory.setReadTimeout(properties.getReadTimeout());

        return builder.clone()
                .baseUrl(properties.getBaseUrl())
                .requestFactory(factory)
                .defaultHeader("Token", properties.getToken())
                .defaultHeader("Accept", MediaType.APPLICATION_JSON_VALUE)
                .build();
    }
}
