package com.watchstore.supplier.service;

import com.watchstore.inventory.repository.StockReceiptRepository;
import com.watchstore.supplier.dto.request.SupplierRequest;
import com.watchstore.supplier.dto.response.SupplierResponse;
import com.watchstore.supplier.entity.Supplier;
import com.watchstore.supplier.entity.SupplierStatus;
import com.watchstore.supplier.repository.SupplierRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Locale;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class SupplierService {
    private final SupplierRepository supplierRepository;
    private final StockReceiptRepository stockReceiptRepository;

    public List<SupplierResponse> getAll() {
        return supplierRepository.findAll(Sort.by("name", "id")).stream()
                .map(this::toResponse)
                .toList();
    }

    public SupplierResponse getById(Long id) {
        return toResponse(findSupplier(id));
    }

    @Transactional
    public SupplierResponse create(SupplierRequest request) {
        String code = request.getCode().strip().toUpperCase(Locale.ROOT);
        if (supplierRepository.existsByCode(code)) {
            throw duplicateCode();
        }

        Supplier supplier = Supplier.builder().code(code).build();
        applyDetails(supplier, request);
        return save(supplier);
    }

    @Transactional
    public SupplierResponse update(Long id, SupplierRequest request) {
        Supplier supplier = findSupplier(id);
        String code = request.getCode().strip().toUpperCase(Locale.ROOT);
        if (supplierRepository.existsByCodeAndIdNot(code, id)) {
            throw duplicateCode();
        }

        supplier.setCode(code);
        applyDetails(supplier, request);
        return save(supplier);
    }

    @Transactional
    public void delete(Long id) {
        Supplier supplier = findSupplier(id);
        if (stockReceiptRepository.existsBySupplier_Id(id)) {
            throw supplierInUse();
        }
        try {
            supplierRepository.delete(supplier);
            supplierRepository.flush();
        } catch (DataIntegrityViolationException exception) {
            throw supplierInUse();
        }
    }

    private Supplier findSupplier(Long id) {
        return supplierRepository.findById(id).orElseThrow(() ->
                new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy nhà cung cấp ID: " + id));
    }

    private SupplierResponse save(Supplier supplier) {
        try {
            return toResponse(supplierRepository.saveAndFlush(supplier));
        } catch (DataIntegrityViolationException exception) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Không thể lưu nhà cung cấp do dữ liệu xung đột", exception);
        }
    }

    private void applyDetails(Supplier supplier, SupplierRequest request) {
        supplier.setName(request.getName().strip());
        supplier.setContactName(trimToNull(request.getContactName()));
        supplier.setPhone(trimToNull(request.getPhone()));
        supplier.setEmail(trimToNull(request.getEmail()));
        supplier.setAddress(trimToNull(request.getAddress()));
        supplier.setTaxCode(trimToNull(request.getTaxCode()));
        supplier.setNote(trimToNull(request.getNote()));
        if (request.getStatus() != null) {
            supplier.setStatus(SupplierStatus.valueOf(request.getStatus()));
        }
    }

    private String trimToNull(String value) {
        return value == null || value.isBlank() ? null : value.strip();
    }

    private ResponseStatusException duplicateCode() {
        return new ResponseStatusException(HttpStatus.CONFLICT, "Mã nhà cung cấp đã tồn tại");
    }

    private ResponseStatusException supplierInUse() {
        return new ResponseStatusException(HttpStatus.CONFLICT,
                "Nhà cung cấp đang được sử dụng. Có thể chuyển sang trạng thái ngừng hoạt động.");
    }

    private SupplierResponse toResponse(Supplier supplier) {
        return SupplierResponse.builder()
                .id(supplier.getId())
                .code(supplier.getCode())
                .name(supplier.getName())
                .contactName(supplier.getContactName())
                .phone(supplier.getPhone())
                .email(supplier.getEmail())
                .address(supplier.getAddress())
                .taxCode(supplier.getTaxCode())
                .note(supplier.getNote())
                .status(supplier.getStatus().name())
                .createdAt(supplier.getCreatedAt())
                .updatedAt(supplier.getUpdatedAt())
                .build();
    }
}
