package com.watchstore.user.dto.request;
import com.watchstore.user.entity.UserStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;
@Data
public class UpdateUserStatusRequest {

    @NotNull(message = "Trạng thái không được để trống")
    private UserStatus status;

    @NotBlank(message = "Vui lòng nhập lý do thay đổi trạng thái")
    @Size(max = 500, message = "Lý do tối đa 500 ký tự")
    private String reason;
}
