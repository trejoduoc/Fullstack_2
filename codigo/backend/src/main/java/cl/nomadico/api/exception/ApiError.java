package cl.nomadico.api.exception;

import java.util.Map;

public record ApiError(String message, Map<String, String> details) {
}