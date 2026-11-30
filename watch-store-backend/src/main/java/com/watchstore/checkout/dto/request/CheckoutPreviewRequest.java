package com.watchstore.checkout.dto.request;

import com.watchstore.payment.enums.PaymentMethod;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
public class CheckoutPreviewRequest {

    @NotEmpty
    @Size(max = 100)
    private List<@NotNull @Positive Long> cartItemIds;

    @Valid
    @NotNull
    private ShippingAddressRequest address;

    @NotNull
    @Positive
    private Integer shippingServiceId;

    @NotNull
    private PaymentMethod paymentMethod;
}