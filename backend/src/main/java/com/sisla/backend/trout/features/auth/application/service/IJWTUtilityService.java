package com.sisla.backend.trout.features.auth.application.service;

import com.nimbusds.jose.JOSEException;
import com.nimbusds.jwt.JWTClaimsSet;
import com.sisla.backend.trout.features.auth.domain.model.RoleEnum;

import java.text.ParseException;

/**
 * Contract for signing and validating RS256 JSON Web Tokens.
 */
public interface IJWTUtilityService {

    String generateJWT(Long idUsuario, String email, RoleEnum role) throws JOSEException;

    JWTClaimsSet parseJWT(String jwt) throws ParseException, JOSEException;
}
