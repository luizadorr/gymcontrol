package com.gymcontrol.config;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.sql.SQLException;
import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(DataIntegrityViolationException.class)
    @ResponseStatus(HttpStatus.CONFLICT)
    public Map<String, String> handleDataIntegrity(DataIntegrityViolationException ex) {
        String rootMsg = ex.getMostSpecificCause() != null ? ex.getMostSpecificCause().getMessage() : "";
        if (rootMsg.contains("violates foreign key constraint")) {
            return Map.of("erro", "RN05: Registro vinculado a histórico (matrículas/pagamentos) não pode ser excluído, apenas inativado.");
        }
        return Map.of("erro", "Violação de integridade: " + rootMsg);
    }

    @ExceptionHandler(Exception.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public Map<String, String> handleGeneric(Exception ex) {
        Throwable cause = ex;
        while (cause != null) {
            if (cause instanceof SQLException sqlEx && sqlEx.getMessage() != null) {
                String msg = sqlEx.getMessage().replaceFirst("^ERROR:\\s*", "").split("\\n")[0];
                return Map.of("erro", msg);
            }
            cause = cause.getCause();
        }
        return Map.of("erro", ex.getMessage() != null ? ex.getMessage() : "Erro inesperado");
    }
}
