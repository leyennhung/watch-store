package com.watchstore.auth.service;

import com.watchstore.common.exception.AppException;
import com.watchstore.common.exception.ErrorCode;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.web.client.RestTemplateBuilder;
import org.springframework.security.oauth2.core.OAuth2TokenValidatorResult;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtException;
import org.springframework.security.oauth2.jwt.JwtTimestampValidator;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.security.oauth2.core.OAuth2Error;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;

import java.time.Duration;
import java.util.Locale;
import java.util.Set;

@Component
public class GoogleIdentityVerifier {
    private static final Set<String> ISSUERS = Set.of("accounts.google.com", "https://accounts.google.com");
    private final NimbusJwtDecoder decoder;
    private final String clientId;

    public GoogleIdentityVerifier(@Value("${GOOGLE_CLIENT_ID:}") String clientId, RestTemplateBuilder builder) {
        this.clientId = clientId;
        decoder = NimbusJwtDecoder.withJwkSetUri("https://www.googleapis.com/oauth2/v3/certs")
                .restOperations(builder.setConnectTimeout(Duration.ofSeconds(4))
                        .setReadTimeout(Duration.ofSeconds(4)).build())
                .build();
        JwtTimestampValidator timestamps = new JwtTimestampValidator();
        decoder.setJwtValidator(jwt -> jwt.getExpiresAt() == null
                ? OAuth2TokenValidatorResult.failure(new OAuth2Error("invalid_token"))
                : timestamps.validate(jwt));
    }

    public Identity verify(String token, String nonce) {
        if (!StringUtils.hasText(clientId)) {
            throw new AppException(ErrorCode.INTERNAL_SERVER_ERROR, "Chưa cấu hình đăng nhập Google.");
        }

        Jwt jwt;
        try {
            jwt = decoder.decode(token);
        } catch (JwtException | IllegalArgumentException exception) {
            throw invalidToken();
        }

        String issuer = jwt.getClaimAsString("iss");
        String authorizedParty = jwt.getClaimAsString("azp");
        String subject = jwt.getSubject();
        String email = jwt.getClaimAsString("email");
        if (issuer == null || !ISSUERS.contains(issuer)
                || jwt.getAudience() == null || !jwt.getAudience().contains(clientId)
                || (jwt.getAudience().size() > 1 && !clientId.equals(authorizedParty))
                || (authorizedParty != null && !clientId.equals(authorizedParty))
                || !nonce.equals(jwt.getClaimAsString("nonce"))
                || !Boolean.TRUE.equals(jwt.getClaimAsBoolean("email_verified"))
                || subject == null || !subject.matches("[!-~]{1,255}")
                || !StringUtils.hasText(email) || email.length() > 255) {
            throw invalidToken();
        }

        email = email.strip().toLowerCase(Locale.ROOT);
        if (!email.endsWith("@gmail.com") && !StringUtils.hasText(jwt.getClaimAsString("hd"))) {
            throw new AppException(ErrorCode.FORBIDDEN, "Hãy dùng Gmail hoặc email Google Workspace.");
        }
        String name = jwt.getClaimAsString("name");
        return new Identity(subject, email, StringUtils.hasText(name) ? name.strip() : email);
    }

    private AppException invalidToken() {
        return new AppException(ErrorCode.INVALID_TOKEN, "Google không xác minh được thông tin đăng nhập.");
    }

    public record Identity(String subject, String email, String name) {}
}
