package com.watchstore.movement.dto.request;

import com.watchstore.movement.enums.MovementType;
import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class MovementRequest {
    @NotBlank(message = "Tên bộ máy không được để trống")
    @Size(max = 100, message = "Tên bộ máy tối đa 100 ký tự")
    private String name;

    @NotNull(message = "Loại bộ máy không được để trống")
    private MovementType type;

    @Size(max = 100, message = "Nhà sản xuất tối đa 100 ký tự")
    private String manufacturer;

    @PositiveOrZero(message = "Thời gian trữ cót phải >= 0")
    private Integer powerReserve;

    @PositiveOrZero(message = "Số chân kính phải >= 0")
    private Integer jewelCount;

    @PositiveOrZero(message = "Tần số phải >= 0")
    private Integer frequency;

    private String description;
}