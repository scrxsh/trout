package com.sisla.backend.trout.features.auth.application.dto;

import com.sisla.backend.trout.features.auth.domain.model.RoleEnum;
import com.sisla.backend.trout.features.auth.infrastructure.persistence.entity.UserEntity;

/**
 * Public user projection excluding sensitive credentials such as password hashes.
 */
public record UserDTO(
        Long id,
        String nombre,
        String apellido,
        String email,
        String phoneNumber,
        RoleEnum role
) {
    /**
     * Maps a persisted user entity to a safe response DTO.
     */
    public static UserDTO fromEntity(UserEntity user) {
        RoleEnum roleName = user.getRole() != null ? user.getRole().getName() : null;
        return new UserDTO(
                user.getId(),
                user.getNombre(),
                user.getApellido(),
                user.getEmail(),
                user.getPhoneNumber(),
                roleName
        );
    }
}
