package com.sisla.backend.trout.shared.exception;

/**
 * Exception thrown when an upstream external integration fails or returns an invalid payload.
 */
public class ExternalServiceException extends RuntimeException {

    public ExternalServiceException(String message) {
        super(message);
    }

    public ExternalServiceException(String message, Throwable cause) {
        super(message, cause);
    }
}
