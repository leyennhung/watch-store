package com.watchstore.product.controller.attribute;

import com.watchstore.product.dto.request.AttributeCreateRequest;
import com.watchstore.product.dto.request.AttributeValueCreateRequest;
import com.watchstore.product.dto.response.AttributeResponse;
import com.watchstore.product.dto.response.AttributeValueResponse;
import com.watchstore.product.service.AttributeService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/mgmt/attributes")
@RequiredArgsConstructor
public class AttributeController {
    private final AttributeService service;

    @GetMapping
    public List<AttributeResponse> getAll() {
        return service.getAll();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public AttributeResponse createAttribute(@Valid @RequestBody AttributeCreateRequest request) {
        return service.createAttribute(request);
    }

    @PostMapping("/{attributeId}/values")
    public AttributeValueResponse addValue(@PathVariable Long attributeId, @Valid @RequestBody AttributeValueCreateRequest request) {
        return service.addValue(attributeId, request);
    }
}
