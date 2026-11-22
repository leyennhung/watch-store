package com.watchstore.movement.controller;

import com.watchstore.movement.dto.request.MovementRequest;
import com.watchstore.movement.dto.response.MovementResponse;
import com.watchstore.movement.service.MovementService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/movements")
@RequiredArgsConstructor
public class MovementController {

    private final MovementService movementService;

    // LIST
    @GetMapping
    public ResponseEntity<List<MovementResponse>> getAllMovements() {
        return ResponseEntity.ok(
                movementService.getAllMovements()
        );
    }

    // DETAIL ID
    @GetMapping("/{id}")
    public ResponseEntity<MovementResponse> getMovementById(
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(
                movementService.getMovementById(id)
        );
    }

    // CREATE
    @PostMapping
    public ResponseEntity<MovementResponse> create(@Valid @RequestBody MovementRequest request) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(movementService.create(request));
    }

    // UPDATE
    @PutMapping("/{id}")
    public ResponseEntity<MovementResponse> update(@PathVariable Long id, @Valid @RequestBody MovementRequest request) {
        return ResponseEntity.ok(movementService.update(id, request));
    }

    //DELETE
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        movementService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
