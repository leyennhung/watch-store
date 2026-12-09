package com.watchstore.movement.dto.response;

import com.watchstore.movement.enums.MovementType;
import lombok.*;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MovementResponse {
    private Long id;
    private String name;
    private MovementType type;
    private String manufacturer;
    private Integer powerReserve;
    private Integer jewelCount;
    private Integer frequency;
    private String description;
}
