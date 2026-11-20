package com.watchstore.movement.service;

import com.watchstore.movement.dto.response.MovementResponse;
import com.watchstore.movement.entity.Movement;
import com.watchstore.movement.repository.MovementRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class MovementService {

    private final MovementRepository movementRepository;

    // LIST
    public List<MovementResponse> getAllMovements() {
        return movementRepository.findAll().stream()
                .map(this::mapToMovementResponse)
                .toList();
    }

    // DETAIL ID
    public MovementResponse getMovementById(Long id) {
        Movement movement = movementRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Movement not found with id: " + id
                ));

        return mapToMovementResponse(movement);
    }

    // Chuyển đổi Entity sang Response DTO
    private MovementResponse mapToMovementResponse(Movement movement) {
        return MovementResponse.builder()
                .id(movement.getId())
                .name(movement.getName())
                .type(movement.getType())
                .manufacturer(movement.getManufacturer())
                .powerReserve(movement.getPowerReserve())
                .jewelCount(movement.getJewelCount())
                .frequency(movement.getFrequency())
                .description(movement.getDescription())
                .build();
    }
}
