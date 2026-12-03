package com.watchstore.shipping.ghn.exception;

import lombok.Getter;

@Getter
public class GhnOperationException extends RuntimeException {

    private final boolean outcomeUnknown;

    public GhnOperationException(String message, boolean outcomeUnknown) {
        super(message);
        this.outcomeUnknown = outcomeUnknown;
    }

    public GhnOperationException(String message, boolean outcomeUnknown, Throwable cause) {
        super(message, cause);
        this.outcomeUnknown = outcomeUnknown;
    }
}