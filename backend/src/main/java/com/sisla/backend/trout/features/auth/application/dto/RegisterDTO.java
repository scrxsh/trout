package com.sisla.backend.trout.features.auth.application.dto;

/**
 * Payload accepted for public user registration without exposing internal entity fields such as id or role.
 */
public record RegisterDTO(
        String nombre,
        String apellido,
        String email,
        String password,
        String phoneNumber
) {
}
