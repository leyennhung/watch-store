package com.watchstore.auth.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.watchstore.common.exception.AppException;
import com.watchstore.common.exception.ErrorCode;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.web.client.RestTemplateBuilder;
import org.springframework.http.RequestEntity;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.util.UriComponentsBuilder;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.time.Duration;
import java.util.HexFormat;
import java.util.Locale;

@Component
public class FacebookIdentityVerifier {
    private static final String GRAPH = "https://graph.facebook.com/v27.0";
    private final RestTemplate http;
    private final String appId;
    private final String appSecret;
    private final String redirectUri;

    public FacebookIdentityVerifier(RestTemplateBuilder builder,
                                    @Value("${FACEBOOK_APP_ID:}") String appId,
                                    @Value("${FACEBOOK_APP_SECRET:}") String appSecret,
                                    @Value("${FACEBOOK_REDIRECT_URI:}") String redirectUri) {
        this.http = builder.setConnectTimeout(Duration.ofSeconds(4)).setReadTimeout(Duration.ofSeconds(5)).build();
        this.appId = appId.strip();
        this.appSecret = appSecret.strip();
        this.redirectUri = redirectUri.strip();
    }

    public Identity verify(String code) {
        if (!StringUtils.hasText(appId) || !StringUtils.hasText(appSecret) || !StringUtils.hasText(redirectUri)) {
            throw new AppException(ErrorCode.INTERNAL_SERVER_ERROR, "Chưa cấu hình đăng nhập Facebook.");
        }

        URI tokenUri = UriComponentsBuilder.fromHttpUrl(GRAPH + "/oauth/access_token")
                .queryParam("client_id", "{appId}")
                .queryParam("client_secret", "{secret}")
                .queryParam("redirect_uri", "{redirect}")
                .queryParam("code", "{code}")
                .encode().buildAndExpand(appId, appSecret, redirectUri, code).toUri();
        JsonNode token = get(RequestEntity.get(tokenUri).build());
        String accessToken = token.path("access_token").asText();
        if (!StringUtils.hasText(accessToken)) {
            throw invalidCredentials();
        }

        // Mã được đổi trực tiếp bằng thông tin app, không nhận access token từ trình duyệt.
        URI profileUri = UriComponentsBuilder.fromHttpUrl(GRAPH + "/me")
                .queryParam("fields", "id,name,email")
                .queryParam("appsecret_proof", proof(accessToken))
                .build().toUri();
        JsonNode profile = get(RequestEntity.get(profileUri)
                .headers(headers -> headers.setBearerAuth(accessToken)).build());
        String id = profile.path("id").asText();
        String email = profile.path("email").asText().strip().toLowerCase(Locale.ROOT);
        if (!id.matches("[0-9]{1,255}")) {
            throw invalidCredentials();
        }
        if (email.length() > 255 || !email.matches("[^\\s@]+@[^\\s@]+")) {
            throw new AppException(ErrorCode.FORBIDDEN, "Facebook chưa cung cấp email cho Watch Store.");
        }
        String name = profile.path("name").asText().strip();
        return new Identity(id, email, name.isEmpty() ? email : name);
    }

    private JsonNode get(RequestEntity<Void> request) {
        try {
            JsonNode body = http.exchange(request, JsonNode.class).getBody();
            if (body == null) {
                throw invalidCredentials();
            }
            return body;
        } catch (RestClientException exception) {
            // Thông báo HTTP của Graph có thể chứa URL với thông tin bí mật.
            throw invalidCredentials();
        }
    }

    private String proof(String accessToken) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(appSecret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            return HexFormat.of().formatHex(mac.doFinal(accessToken.getBytes(StandardCharsets.UTF_8)));
        } catch (GeneralSecurityException exception) {
            throw new AppException(ErrorCode.INTERNAL_SERVER_ERROR);
        }
    }

    private AppException invalidCredentials() {
        return new AppException(ErrorCode.INVALID_TOKEN, "Không thể xác minh đăng nhập Facebook.");
    }

    public record Identity(String subject, String email, String name) {}
}
