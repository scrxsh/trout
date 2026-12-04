package com.sisla.backend.trout.shared.exception;

import jakarta.persistence.EntityNotFoundException;
import jakarta.servlet.http.HttpServletRequest;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.MessageSourceResolvable;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.validation.FieldError;
import org.springframework.validation.method.ParameterValidationResult;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.HandlerMethodValidationException;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

import java.net.URI;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Translates domain, validation, persistence, and upstream errors into RFC 7807 ProblemDetail responses.
 */
@Slf4j
@RestControllerAdvice
public class GlobalExceptionHandler {

    /**
     * Re-throw Spring Security authorization exceptions so ExceptionTranslationFilter delegates to 403 handler.
     */
    @ExceptionHandler(AccessDeniedException.class)
    public void handleAccessDenied(AccessDeniedException ex) {
        throw ex;
    }

    /**
     * Re-throw Spring Security authentication exceptions so ExceptionTranslationFilter delegates to 401 handler.
     */
    @ExceptionHandler(AuthenticationException.class)
    public void handleAuthenticationException(AuthenticationException ex) {
        throw ex;
    }

    @ExceptionHandler({ResourceNotFoundException.class, EntityNotFoundException.class})
    public ResponseEntity<ProblemDetail> handleNotFound(RuntimeException ex, HttpServletRequest request) {
        return buildProblem(
                HttpStatus.NOT_FOUND,
                "urn:trout:error:not-found",
                "Not Found",
                ex.getMessage(),
                request
        );
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ProblemDetail> handleValidationErrors(
            MethodArgumentNotValidException ex,
            HttpServletRequest request) {
        Map<String, String> fieldErrors = new LinkedHashMap<>();
        for (FieldError fieldError : ex.getBindingResult().getFieldErrors()) {
            fieldErrors.putIfAbsent(
                    fieldError.getField(),
                    fieldError.getDefaultMessage() != null ? fieldError.getDefaultMessage() : "Valor inválido"
            );
        }
        ResponseEntity<ProblemDetail> response = buildProblem(
                HttpStatus.BAD_REQUEST,
                "urn:trout:error:validation",
                "Validation Error",
                "Error de validación en los datos enviados",
                request
        );
        if (response.getBody() != null) {
            response.getBody().setProperty("errors", fieldErrors);
        }
        return response;
    }

    @ExceptionHandler(HandlerMethodValidationException.class)
    public ResponseEntity<ProblemDetail> handleHandlerMethodValidation(
            HandlerMethodValidationException ex,
            HttpServletRequest request) {
        Map<String, String> errors = new LinkedHashMap<>();
        for (ParameterValidationResult result : ex.getParameterValidationResults()) {
            String paramPrefix = result.getMethodParameter().getParameterName();
            String indexSuffix = result.getContainerIndex() != null ? "[" + result.getContainerIndex() + "]" : "";
            for (MessageSourceResolvable resolvable : result.getResolvableErrors()) {
                String key;
                if (resolvable instanceof FieldError fieldError) {
                    key = (paramPrefix != null ? paramPrefix : "item") + indexSuffix + "." + fieldError.getField();
                } else {
                    key = (paramPrefix != null ? paramPrefix : "param") + indexSuffix;
                }
                String msg = resolvable.getDefaultMessage() != null ? resolvable.getDefaultMessage() : "Valor inválido";
                errors.putIfAbsent(key, msg);
            }
        }
        ResponseEntity<ProblemDetail> response = buildProblem(
                HttpStatus.BAD_REQUEST,
                "urn:trout:error:validation",
                "Validation Error",
                "Error de validación en los datos enviados",
                request
        );
        if (response.getBody() != null) {
            response.getBody().setProperty("errors", errors);
        }
        return response;
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<ProblemDetail> handleUnreadableMessage(
            HttpMessageNotReadableException ex,
            HttpServletRequest request) {
        return buildProblem(
                HttpStatus.BAD_REQUEST,
                "urn:trout:error:malformed-request",
                "Bad Request",
                "El cuerpo JSON de la solicitud es inválido o está mal formado",
                request
        );
    }

    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ResponseEntity<ProblemDetail> handleTypeMismatch(
            MethodArgumentTypeMismatchException ex,
            HttpServletRequest request) {
        return buildProblem(
                HttpStatus.BAD_REQUEST,
                "urn:trout:error:invalid-parameter",
                "Bad Request",
                "Parámetro inválido: " + ex.getName(),
                request
        );
    }

    @ExceptionHandler(MissingServletRequestParameterException.class)
    public ResponseEntity<ProblemDetail> handleMissingParameter(
            MissingServletRequestParameterException ex,
            HttpServletRequest request) {
        return buildProblem(
                HttpStatus.BAD_REQUEST,
                "urn:trout:error:missing-parameter",
                "Bad Request",
                "Parámetro requerido faltante: " + ex.getParameterName(),
                request
        );
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<ProblemDetail> handleIllegalArgument(
            IllegalArgumentException ex,
            HttpServletRequest request) {
        return buildProblem(
                HttpStatus.BAD_REQUEST,
                "urn:trout:error:bad-request",
                "Bad Request",
                ex.getMessage(),
                request
        );
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<ProblemDetail> handleDataIntegrityViolation(
            DataIntegrityViolationException ex,
            HttpServletRequest request) {
        return buildProblem(
                HttpStatus.CONFLICT,
                "urn:trout:error:conflict",
                "Conflict",
                "Conflicto de integridad con un registro existente",
                request
        );
    }

    @ExceptionHandler(ExternalServiceException.class)
    public ResponseEntity<ProblemDetail> handleExternalService(
            ExternalServiceException ex,
            HttpServletRequest request) {
        return buildProblem(
                HttpStatus.BAD_GATEWAY,
                "urn:trout:error:external-service",
                "Bad Gateway",
                ex.getMessage(),
                request
        );
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ProblemDetail> handleUnexpected(Exception ex, HttpServletRequest request) {
        log.error("Error interno no controlado en {}", request.getRequestURI(), ex);
        return buildProblem(
                HttpStatus.INTERNAL_SERVER_ERROR,
                "urn:trout:error:internal-error",
                "Internal Server Error",
                "Ocurrió un error interno inesperado",
                request
        );
    }

    private ResponseEntity<ProblemDetail> buildProblem(
            HttpStatus status,
            String typeUrn,
            String title,
            String detail,
            HttpServletRequest request) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(status, detail);
        problem.setType(URI.create(typeUrn));
        problem.setTitle(title);
        problem.setInstance(URI.create(request.getRequestURI()));
        problem.setProperty("timestamp", Instant.now().toString());
        return ResponseEntity.status(status)
                .contentType(MediaType.APPLICATION_PROBLEM_JSON)
                .body(problem);
    }
}
