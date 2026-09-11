package com.ibizabroker.bibliotheque.exceptions;

import org.springframework.http.HttpStatus;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

import java.util.HashMap;
import java.util.Map;

@RestControllerAdvice
public class ApiExceptionHandler {

    @ExceptionHandler(BadRequestException.class)
    public ResponseEntity<Map<String, String>> handleBadRequest(BadRequestException exception) {
        return buildResponse(HttpStatus.BAD_REQUEST, exception.getMessage());
    }

    @ExceptionHandler(NotFoundException.class)
    public ResponseEntity<Map<String, String>> handleNotFound(NotFoundException exception) {
        return buildResponse(HttpStatus.NOT_FOUND, exception.getMessage());
    }

    @ExceptionHandler(BusinessException.class)
    public ResponseEntity<Map<String, String>> handleBusinessException(BusinessException exception) {
        return buildResponse(HttpStatus.CONFLICT, exception.getMessage());
    }

    @ExceptionHandler(ForbiddenException.class)
    public ResponseEntity<Map<String, String>> handleForbidden(ForbiddenException exception) {
        return buildResponse(HttpStatus.FORBIDDEN, exception.getMessage());
    }

    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ResponseEntity<Map<String, String>> handleTypeMismatch(MethodArgumentTypeMismatchException exception) {
        String name = exception.getName();

        if ("statut".equals(name)) {
            return buildResponse(
                    HttpStatus.BAD_REQUEST,
                    "Le statut est invalide. Valeurs possibles: EN_ATTENTE, DISPONIBLE, ANNULEE, EXPIREE, HONOREE."
            );
        }

        return buildResponse(HttpStatus.BAD_REQUEST, name + " doit etre un nombre valide.");
    }

    @ExceptionHandler(MissingServletRequestParameterException.class)
    public ResponseEntity<Map<String, String>> handleMissingParameter(MissingServletRequestParameterException exception) {
        return buildResponse(HttpStatus.BAD_REQUEST, exception.getParameterName() + " est obligatoire.");
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<Map<String, String>> handleUnreadableMessage(HttpMessageNotReadableException exception) {
        return buildResponse(HttpStatus.BAD_REQUEST, "La requete JSON est absente ou mal formee.");
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<Map<String, String>> handleDataIntegrityViolation(DataIntegrityViolationException exception) {
        String technicalMessage = exception.getMostSpecificCause() != null
                ? exception.getMostSpecificCause().getMessage()
                : exception.getMessage();

        if (technicalMessage != null) {
            String lowerMessage = technicalMessage.toLowerCase();

            if (lowerMessage.contains("username")) {
                return buildResponse(HttpStatus.CONFLICT, "Ce nom d'utilisateur existe déjà.");
            }
            if (lowerMessage.contains("name")) {
                return buildResponse(HttpStatus.CONFLICT, "Ce nom existe déjà.");
            }
            if (lowerMessage.contains("user_role")) {
                return buildResponse(HttpStatus.CONFLICT, "Ce rôle est déjà associé à cet utilisateur.");
            }
            if (lowerMessage.contains("role")) {
                return buildResponse(HttpStatus.CONFLICT, "Le rôle demandé n'est pas valide.");
            }
        }

        return buildResponse(HttpStatus.CONFLICT, "Cette information existe déjà ou n'est pas valide.");
    }

    private ResponseEntity<Map<String, String>> buildResponse(HttpStatus status, String message) {
        Map<String, String> response = new HashMap<>();
        response.put("error", status.getReasonPhrase());
        response.put("message", message);
        return ResponseEntity.status(status).body(response);
    }
}
