package com.watchstore.payment.integration.vnpay;

import com.watchstore.payment.config.VnpayProperties;
import com.watchstore.payment.dto.request.VnpayRefundRequest;
import com.watchstore.payment.dto.response.VnpayRefundResponse;
import org.springframework.context.annotation.Profile;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

@Component
@Profile("!refund-demo")
public class VnpayRefundClient implements RefundGateway {

    private final VnpayProperties properties;
    private final RestClient restClient;

    public VnpayRefundClient(VnpayProperties properties) {
        this.properties = properties;

        var factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(
                Math.toIntExact(properties.getConnectTimeout().toMillis()));
        factory.setReadTimeout(
                Math.toIntExact(properties.getReadTimeout().toMillis()));

        this.restClient = RestClient.builder()
                .requestFactory(factory)
                .build();
    }

    @Override
    public VnpayRefundResponse refund(VnpayRefundRequest request) {

        String data = VnpaySignatureUtils.buildRefundRequestData(request);
        String signature = VnpaySignatureUtils.sign(
                properties.getSecretKey(), data);

        var signedRequest = request.toBuilder()
                .secureHash(signature)
                .build();

        return restClient.post()
                .uri(properties.getVnpApiUrl())
                .contentType(MediaType.APPLICATION_JSON)
                .accept(MediaType.APPLICATION_JSON)
                .body(signedRequest)
                .retrieve()
                .body(VnpayRefundResponse.class);
    }
}