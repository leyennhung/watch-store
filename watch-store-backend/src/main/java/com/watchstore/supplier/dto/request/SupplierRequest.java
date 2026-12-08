package com.watchstore.supplier.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class SupplierRequest {
    @NotBlank(message = "Mã nhà cung cấp không được để trống")
    @Size(max = 50)
    private String code;

    @NotBlank(message = "Tên nhà cung cấp không được để trống")
    @Size(max = 255)
    private String name;

    @Size(max = 150)
    private String contactName;

    @Size(max = 30)
    private String phone;

    @Email(message = "Email nhà cung cấp không hợp lệ")
    @Size(max = 255)
    private String email;

    @Size(max = 500)
    private String address;

    @Size(max = 50)
    private String taxCode;

    @Size(max = 10000)
    private String note;

    @Pattern(regexp = "ACTIVE|INACTIVE", message = "Trạng thái phải là ACTIVE hoặc INACTIVE")
    private String status;
}
