package com.watchstore.inventory.repository;

import java.math.BigDecimal;

public interface InventoryProductProjection {
    Long getId();
    String getName();
    String getSlug();
    String getBrandName();
    String getBrandSlug();
    String getCategoryName();
    String getCategorySlug();
    String getImageUrl();
    BigDecimal getMinOriginalPrice();
    BigDecimal getMinSalePrice();
    String getStatus();
    Long getTotalVariants();
    Long getTotalStock();
    Long getTotalReserved();
    Long getTotalAvailable();
}
