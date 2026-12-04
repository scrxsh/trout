package com.sisla.backend.trout.features.auth.application.validation;

import com.sisla.backend.trout.features.auth.application.dto.ResponseDTO;
import com.sisla.backend.trout.features.auth.infrastructure.persistence.entity.UserEntity;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.regex.Pattern;

/**
 * Accumulates all registration validation errors without overwriting prior field messages.
 */
@Service
public class UserValidation {

    private static final Pattern EMAIL_PATTERN =
            Pattern.compile("^[\\w-.]+@([\\w-]+\\.)+[\\w-]{2,10}$");
    private static final Pattern PASSWORD_PATTERN =
            Pattern.compile("^(?=.*\\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[a-zA-Z]).{8,16}$");
    private static final Pattern PHONE_PATTERN =
            Pattern.compile("^[+\\d\\s()-]{7,20}$");

    /**
     * Validates user registration fields and populates error count, error list, and summary message.
     */
    public ResponseDTO validate(UserEntity user) {
        List<String> errors = new ArrayList<>();

        if (user == null) {
            errors.add("Los datos del usuario son obligatorios");
            return new ResponseDTO(errors.size(), String.join(" | ", errors), errors);
        }

        if (isInvalidLength(user.getNombre(), 3, 25)) {
            errors.add("El campo nombre no puede ser nulo y debe tener entre 3 y 25 caracteres");
        }

        if (isInvalidLength(user.getApellido(), 3, 30)) {
            errors.add("El campo apellido no puede ser nulo y debe tener entre 3 y 30 caracteres");
        }

        if (user.getEmail() == null || !EMAIL_PATTERN.matcher(user.getEmail().trim()).matches()) {
            errors.add("El campo email no es válido");
        }

        if (user.getPassword() == null || !PASSWORD_PATTERN.matcher(user.getPassword()).matches()) {
            errors.add("La contraseña debe tener entre 8 y 16 caracteres, con al menos una minúscula, una mayúscula y un número.");
        }

        if (user.getPhoneNumber() == null || !PHONE_PATTERN.matcher(user.getPhoneNumber().trim()).matches()) {
            errors.add("El número de teléfono no es válido");
        }

        ResponseDTO response = new ResponseDTO();
        response.setNumOfErrors(errors.size());
        response.setErrors(errors);
        response.setMsj(errors.isEmpty() ? null : String.join(" | ", errors));
        return response;
    }

    private static boolean isInvalidLength(String value, int min, int max) {
        if (value == null) {
            return true;
        }
        int length = value.trim().length();
        return length < min || length > max;
    }
}
