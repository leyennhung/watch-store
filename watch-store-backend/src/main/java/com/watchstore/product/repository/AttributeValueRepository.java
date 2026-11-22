package com.watchstore.product.repository;

import com.watchstore.product.entity.AttributeValue;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface AttributeValueRepository extends JpaRepository<AttributeValue, Long> {
    //tìm giá trị theo thuộc tính và tên, không phân biệt chữ hoa/thường
    Optional<AttributeValue> findByAttribute_IdAndValueIgnoreCase(
            Long attributeId,
            String value
    );
}
