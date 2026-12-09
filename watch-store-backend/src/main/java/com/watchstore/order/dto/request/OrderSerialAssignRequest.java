package com.watchstore.order.dto.request;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.util.List;

@Data
public class OrderSerialAssignRequest {

    @NotEmpty(message = "Serial IDs are required")
    @Size(max = 100, message = "Too many serial numbers")
    private List<@NotNull @Positive Long> serialIds;
}