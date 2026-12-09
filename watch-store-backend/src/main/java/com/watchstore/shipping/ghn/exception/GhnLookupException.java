package com.watchstore.shipping.ghn.exception;

import lombok.Getter;

@Getter
public class GhnLookupException extends RuntimeException {
    private final String category;

    public GhnLookupException(String category) {
        super(category);
        this.category = category;
    }
}
