package com.watchstore.movement.service;

import com.watchstore.movement.dto.request.MovementRequest;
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
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy bộ máy với ID: " + id));
        return mapToMovementResponse(movement);
    }

    // CREATE Movement
    @Transactional
    public MovementResponse create(MovementRequest request) {

        Movement movement = Movement.builder()
                .name(request.getName())
                .type(request.getType())
                .manufacturer(request.getManufacturer())
                .powerReserve(request.getPowerReserve())
                .jewelCount(request.getJewelCount())
                .frequency(request.getFrequency())
                .description(request.getDescription())
                .build();

        Movement saved = movementRepository.save(movement);
        return mapToMovementResponse(saved);
    }

    // UPDATE Movement
    @Transactional
    public MovementResponse update(Long id, MovementRequest request) {

        Movement movement = movementRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy bộ máy với ID: " + id));

        movement.setName(request.getName());
        movement.setType(request.getType());
        movement.setManufacturer(request.getManufacturer());
        movement.setPowerReserve(request.getPowerReserve());
        movement.setJewelCount(request.getJewelCount());
        movement.setFrequency(request.getFrequency());
        movement.setDescription(request.getDescription());

        Movement updated = movementRepository.save(movement);
        return mapToMovementResponse(updated);
    }

    // DELETE Movement
    @Transactional
    public void delete(Long id) {
        Movement movement = movementRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy bộ máy với ID: " + id));

        // Không cho xóa nếu Movement đang được Product sử dụng
        if (movementRepository.existsByIdAndProductsIsNotEmpty(id)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Không thể xóa bộ máy vì đang có sản phẩm sử dụng");
        }
        movementRepository.delete(movement);
        // Đẩy lệnh DELETE xuống database trong transaction
        movementRepository.flush();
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
