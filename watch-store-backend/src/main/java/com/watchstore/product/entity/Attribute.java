package com.watchstore.product.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "attributes")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Attribute {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String name;

    @OneToMany(mappedBy = "attribute")
    @Builder.Default
    private Set<AttributeValue> values = new HashSet<>();

    @ManyToMany(mappedBy = "variantAttributes")
    @Builder.Default
    private Set<Product> products = new HashSet<>();

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
    }

    public void addValue(AttributeValue value) {
        values.add(value);
        value.setAttribute(this);
    }

    public void removeValue(AttributeValue value) {
        values.remove(value);
        value.setAttribute(null);
    }
}