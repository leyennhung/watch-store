package com.watchstore.checkout.dto.request;

import jakarta.validation.constraints.*;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ShippingAddressRequest {

    @NotBlank
    @Size(max = 150)
    private String recipientName;

    @NotBlank
    @Pattern(regexp = "^(0|\\+84)[0-9]{9}$")
    private String recipientPhone;

    @Email
    @Size(max = 255)
    private String recipientEmail;

    @NotNull
    @Positive
    private Integer provinceId;

    @NotNull
    @Positive
    private Integer districtId;

    @NotBlank
    @Size(max = 20)
    private String wardCode;

    @NotBlank
    @Size(max = 500)
    private String addressDetail;
}
