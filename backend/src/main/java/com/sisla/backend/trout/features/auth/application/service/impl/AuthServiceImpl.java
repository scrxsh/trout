package com.sisla.backend.trout.features.auth.application.service.impl;

import com.sisla.backend.trout.features.auth.application.dto.LoginDTO;
import com.sisla.backend.trout.features.auth.application.dto.RegisterDTO;
import com.sisla.backend.trout.features.auth.application.dto.ResponseDTO;
import com.sisla.backend.trout.features.auth.application.service.IAuthService;
import com.sisla.backend.trout.features.auth.application.service.IJWTUtilityService;
import com.sisla.backend.trout.features.auth.application.validation.UserValidation;
import com.sisla.backend.trout.features.auth.domain.model.RoleEnum;
import com.sisla.backend.trout.features.auth.infrastructure.persistence.entity.RoleEntity;
import com.sisla.backend.trout.features.auth.infrastructure.persistence.entity.UserEntity;
import com.sisla.backend.trout.features.auth.infrastructure.persistence.repository.RoleRepository;
import com.sisla.backend.trout.features.auth.infrastructure.persistence.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Optional;

/**
 * Handles credential verification, registration with default CITIZEN role, and RS256 JWT issuance.
 */
@Service
public class AuthServiceImpl implements IAuthService {

    private static final String INVALID_CREDENTIALS_MSG = "Credenciales inválidas";

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final IJWTUtilityService jwtUtilityService;
    private final UserValidation userValidation;
    private final PasswordEncoder passwordEncoder;

    public AuthServiceImpl(
            UserRepository userRepository,
            RoleRepository roleRepository,
            IJWTUtilityService jwtUtilityService,
            UserValidation userValidation,
            PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.jwtUtilityService = jwtUtilityService;
        this.userValidation = userValidation;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public HashMap<String, String> login(LoginDTO login) throws Exception {
        HashMap<String, String> response = new HashMap<>();
        if (login == null || login.getEmail() == null || login.getPassword() == null) {
            response.put("error", INVALID_CREDENTIALS_MSG);
            return response;
        }

        Optional<UserEntity> userOpt = userRepository.findByEmail(login.getEmail().trim());
        if (userOpt.isEmpty() || !passwordEncoder.matches(login.getPassword(), userOpt.get().getPassword())) {
            response.put("error", INVALID_CREDENTIALS_MSG);
            return response;
        }

        UserEntity user = userOpt.get();
        if (user.getRole() == null || user.getRole().getName() == null) {
            throw new IllegalStateException("El usuario no tiene un rol asignado");
        }

        String token = jwtUtilityService.generateJWT(user.getId(), user.getEmail(), user.getRole().getName());
        response.put("jwt", token);
        return response;
    }

    @Override
    public ResponseDTO register(RegisterDTO registerRequest) {
        UserEntity user = new UserEntity();
        if (registerRequest != null) {
            user.setNombre(trimOrNull(registerRequest.nombre()));
            user.setApellido(trimOrNull(registerRequest.apellido()));
            user.setEmail(trimOrNull(registerRequest.email()));
            user.setPassword(registerRequest.password());
            user.setPhoneNumber(trimOrNull(registerRequest.phoneNumber()));
        }

        ResponseDTO response = userValidation.validate(user);
        if (response.getNumOfErrors() > 0) {
            return response;
        }

        if (userRepository.findByEmail(user.getEmail()).isPresent()) {
            response.setNumOfErrors(1);
            response.setErrors(List.of("El correo ya existe!!!"));
            response.setMsj("El correo ya existe!!!");
            return response;
        }

        RoleEntity citizenRole = roleRepository.findByName(RoleEnum.CITIZEN)
                .orElseThrow(() -> new IllegalStateException("Rol por defecto CITIZEN no encontrado en base de datos"));

        user.setRole(citizenRole);
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        userRepository.save(user);

        response.setMsj("Exitoso!!!");
        return response;
    }

    private static String trimOrNull(String value) {
        return value != null ? value.trim() : null;
    }
}
