package com.watchstore.auth.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class GoogleLoginRequest {
    @NotBlank
    @Size(max = 8192)
    private String idToken;

    @NotBlank
    @Size(max = 128)
    private String nonce;
}
