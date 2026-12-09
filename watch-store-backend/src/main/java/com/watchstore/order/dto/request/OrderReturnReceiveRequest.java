package com.watchstore.order.dto.request;
import com.watchstore.order.enums.ReturnDisposition;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import lombok.Data;
import java.util.List;
@Data
public class OrderReturnReceiveRequest {
    @NotEmpty private List<@NotNull @Valid Line> serials;
    @NotBlank @Size(max = 255) private String reason;
    @Data public static class Line {
        @NotNull @Positive private Long serialId;
        @NotNull private ReturnDisposition disposition;
    }
}
