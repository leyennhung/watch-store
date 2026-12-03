package com.watchstore.shipping.dto.request;

import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class ShipmentCreateRequest {

    @Pattern(regexp = "CHOTHUHANG|CHOXEMHANGKHONGTHU|KHONGCHOXEMHANG")
    private String requiredNote;

    @Size(max = 500)
    private String note;
}