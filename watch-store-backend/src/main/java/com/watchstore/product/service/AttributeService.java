
package com.watchstore.product.service;

import com.watchstore.product.dto.request.AttributeCreateRequest;
import com.watchstore.product.dto.request.AttributeValueCreateRequest;
import com.watchstore.product.dto.response.AttributeResponse;
import com.watchstore.product.dto.response.AttributeValueResponse;
import com.watchstore.product.entity.Attribute;
import com.watchstore.product.entity.AttributeValue;
import com.watchstore.product.repository.AttributeRepository;
import com.watchstore.product.repository.AttributeValueRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.Comparator;
import java.util.List;

import static org.springframework.http.HttpStatus.CONFLICT;
import static org.springframework.http.HttpStatus.NOT_FOUND;

@Service
@RequiredArgsConstructor
public class AttributeService {

    private final AttributeRepository attributeRepository;
    private final AttributeValueRepository valueRepository;

    @Transactional(readOnly = true)
    public List<AttributeResponse> getAll() {
        return attributeRepository.findAll().stream()
                .sorted(Comparator.comparing(Attribute::getId))
                .map(a -> new AttributeResponse(
                        a.getId(),
                        a.getName(),
                        a.getValues().stream()
                                .sorted(Comparator.comparing(AttributeValue::getId))
                                .map(this::toValueResponse)
                                .toList()
                ))
                .toList();
    }

    @Transactional
    public AttributeValueResponse addValue(Long attributeId, AttributeValueCreateRequest request) {
        Attribute attribute = attributeRepository.findById(attributeId)
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "Attribute not found: " + attributeId));

        String value = request.getValue().trim().replaceAll("\\s+", " ");

        return valueRepository
                .findByAttribute_IdAndValueIgnoreCase(attributeId, value)
                .map(this::toValueResponse)
                .orElseGet(() -> {
                    AttributeValue newValue = AttributeValue.builder()
                            .attribute(attribute)
                            .value(value)
                            .colorCode(request.getColorCode())
                            .build();

                    return toValueResponse(valueRepository.save(newValue));
                });
    }

    @Transactional
    public AttributeResponse createAttribute(AttributeCreateRequest request) {
        String name = request.getName().trim().replaceAll("\\s+", " ");
        if (attributeRepository.existsByNameIgnoreCase(name)) {
            throw new ResponseStatusException(CONFLICT, "Attribute already exists: " + name);
        }
        Attribute attribute = Attribute.builder()
                .name(name)
                .build();
        Attribute saved = attributeRepository.save(attribute);
        return new AttributeResponse(
                saved.getId(),
                saved.getName(),
                List.of()
        );
    }


    private AttributeValueResponse toValueResponse(AttributeValue value) {
        return new AttributeValueResponse(
                value.getId(),
                value.getValue(),
                value.getColorCode()
        );
    }
}
