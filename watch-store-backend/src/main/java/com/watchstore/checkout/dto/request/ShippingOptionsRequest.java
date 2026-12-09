package com.watchstore.checkout.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
public class ShippingOptionsRequest {

    @NotEmpty
    @Size(max = 100)
    private List<@NotNull @Positive Long> cartItemIds;

    @Valid
    @NotNull
    private ShippingAddressRequest address;
}