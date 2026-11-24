package com.watchstore.inventory.service;

import com.watchstore.category.dto.response.CategoryResponse;
import com.watchstore.inventory.dto.request.StockReceiptRequest;
import com.watchstore.inventory.dto.request.StockReceiptVariantRequest;
import com.watchstore.inventory.dto.response.InventoryProductDetailResponse;
import com.watchstore.inventory.dto.response.InventoryProductResponse;
import com.watchstore.inventory.dto.response.InventoryVariantResponse;
import com.watchstore.inventory.entity.InventoryTransaction;
import com.watchstore.inventory.entity.InventoryTransactionType;
import com.watchstore.inventory.repository.InventoryProductProjection;
import com.watchstore.inventory.repository.InventoryQueryRepository;
import com.watchstore.inventory.repository.InventoryTransactionRepository;
import com.watchstore.product.dto.response.PageResponse;
import com.watchstore.product.dto.response.VariantAttributeResponse;
import com.watchstore.product.entity.Product;
import com.watchstore.product.entity.ProductVariant;
import com.watchstore.product.entity.SerialNumber;
import com.watchstore.product.enums.ImageType;
import com.watchstore.product.enums.SerialNumberStatus;
import com.watchstore.product.repository.ProductRepository;
import com.watchstore.product.repository.ProductVariantRepository;
import com.watchstore.product.repository.SerialNumberRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.*;

@Service
@RequiredArgsConstructor
public class InventoryService {

        private final ProductVariantRepository productVariantRepository;
        private final SerialNumberRepository serialNumberRepository;
        private final InventoryTransactionRepository inventoryTransactionRepository;
        private final ProductRepository productRepository;
        private final InventoryQueryRepository inventoryQueryRepository;

        @Transactional
        public void receiveStock(StockReceiptRequest request) {
            Set<String> allSerialNumbers = new HashSet<>();
            // Kiểm tra serial trùng trong toàn bộ phiếu nhập
            for (StockReceiptVariantRequest item : request.getVariants()) {
                for (String serial : item.getSerialNumbers()) {
                    String normalizedSerial = serial.trim();
                    if (normalizedSerial.isBlank()) {
                        throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Serial number cannot be blank");
                    }
                    if (!allSerialNumbers.add(normalizedSerial)) {
                        throw new ResponseStatusException(
                                HttpStatus.BAD_REQUEST,
                                "Duplicate serial number in request: " + normalizedSerial
                        );
                    }
                }
            }

            // Kiểm tra serial đã tồn tại trong database
            if (serialNumberRepository.existsBySerialNumberIn(allSerialNumbers)) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "One or more serial numbers already exist"
                );
            }

            // Xử lý từng variant
            for (StockReceiptVariantRequest item : request.getVariants()) {

                ProductVariant variant = productVariantRepository
                        .findByIdForUpdate(item.getVariantId())
                        .orElseThrow(() -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Product variant not found"
                        ));

                List<SerialNumber> serialNumbers = item.getSerialNumbers()
                        .stream()
                        .map(String::trim)
                        .map(serial -> SerialNumber.builder()
                                .variant(variant)
                                .serialNumber(serial)
                                .status(SerialNumberStatus.IN_STOCK)
                                .build())
                        .toList();

                int quantity = serialNumbers.size();

                // Lưu từng serial number
                serialNumberRepository.saveAll(serialNumbers);

                // Cộng tồn kho
                variant.setStockQuantity(variant.getStockQuantity() + quantity);

                // Tạo lịch sử nhập kho
                InventoryTransaction transaction = InventoryTransaction.builder()
                        .variant(variant)
                        .type(InventoryTransactionType.IMPORT)
                        .quantity(quantity)
                        .reason(request.getNote())
                        .build();

                inventoryTransactionRepository.save(transaction);
            }
        }

        // Danh sách sản phẩm trong kho

    @Transactional(readOnly = true)
    public PageResponse<InventoryProductResponse> getInventoryProducts(
            Pageable pageable
    ) {
        Page<InventoryProductProjection> page =
                productVariantRepository.findInventoryProducts(
                        ImageType.MAIN,
                        pageable
                );

        // Lấy ID các sản phẩm trong trang hiện tại
        List<Long> productIds = page.getContent()
                .stream()
                .map(InventoryProductProjection::getId)
                .toList();

        // Lấy danh sách category theo productId
        Map<Long, List<CategoryResponse>> categoriesByProduct =
                new HashMap<>();

        if (!productIds.isEmpty()) {
            List<Product> products =
                    inventoryQueryRepository.findProductsWithCategories(
                            productIds
                    );

            for (Product product : products) {
                List<CategoryResponse> categories = product.getCategories()
                        .stream()
                        .map(category -> CategoryResponse.builder()
                                .id(category.getId())
                                .name(category.getName())
                                .slug(category.getSlug())
                                .build())
                        .toList();

                categoriesByProduct.put(product.getId(), categories);
            }
        }

        // Mapping response
        List<InventoryProductResponse> content = page.getContent()
                .stream()
                .map(item -> InventoryProductResponse.builder()
                        .id(item.getId())
                        .name(item.getName())
                        .slug(item.getSlug())
                        .brandName(item.getBrandName())
                        .brandSlug(item.getBrandSlug())
                        .categories(
                                categoriesByProduct.getOrDefault(
                                        item.getId(),
                                        List.of()
                                )
                        )
                        .imageUrl(item.getImageUrl())
                        .minOriginalPrice(item.getMinOriginalPrice())
                        .minSalePrice(item.getMinSalePrice())
                        .status(item.getStatus())
                        .totalVariants(item.getTotalVariants())
                        .totalStock(item.getTotalStock())
                        .totalReserved(item.getTotalReserved())
                        .totalAvailable(item.getTotalAvailable())
                        .build())
                .toList();

        return PageResponse.<InventoryProductResponse>builder()
                .data(content)
                .page(page.getNumber())
                .size(page.getSize())
                .totalElements(page.getTotalElements())
                .build();
    }


    @Transactional(readOnly = true)
    public InventoryProductDetailResponse getProductInventory(Long productId) {

        // 1. Kiểm tra sản phẩm tồn tại
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Product not found"
                ));

        // 2. Lấy danh sách variant
        List<ProductVariant> variants =
                productVariantRepository.findAllByProduct_IdOrderByIdAsc(productId);

        // 3. Mapping variant
        List<InventoryVariantResponse> variantResponses = variants.stream()
                .map(variant -> {

                    int stock = variant.getStockQuantity() == null
                            ? 0 : variant.getStockQuantity();

                    int reserved = variant.getReservedQuantity() == null
                            ? 0 : variant.getReservedQuantity();

                    return InventoryVariantResponse.builder()
                            .variantId(variant.getId())
                            .sku(variant.getSku())
                            .originalPrice(variant.getOriginalPrice())
                            .salePrice(variant.getSalePrice())
                            .stockQuantity(stock)
                            .reservedQuantity(reserved)
                            .availableQuantity(stock - reserved)
                            .status(variant.getStatus() == null ? null : variant.getStatus().name())
                            .attributes(mapVariantAttributes(variant))
                            .build();
                })
                .toList();

        // 4. Tính tổng tồn kho của sản phẩm
        long totalStock = variantResponses.stream()
                .mapToLong(InventoryVariantResponse::getStockQuantity)
                .sum();

        long totalReserved = variantResponses.stream()
                .mapToLong(InventoryVariantResponse::getReservedQuantity)
                .sum();

        // 5. Trả response
        return InventoryProductDetailResponse.builder()
                .productId(product.getId())
                .productName(product.getName())
                .totalStock(totalStock)
                .totalReserved(totalReserved)
                .totalAvailable(totalStock - totalReserved)
                .variants(variantResponses)
                .build();
    }

    private List<VariantAttributeResponse> mapVariantAttributes(ProductVariant variant) {
        return variant.getAttributeAssignments()
                .stream()
                .map(assignment -> VariantAttributeResponse.builder()
                        .attributeName(assignment.getAttribute().getName())
                        .attributeValue(assignment.getAttributeValue().getValue())
                        .build())
                .toList();
    }
}

