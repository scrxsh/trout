package com.sisla.backend.trout.features.auth.application.service.impl;

import com.nimbusds.jose.JOSEException;
import com.nimbusds.jose.JOSEObjectType;
import com.nimbusds.jose.JWSAlgorithm;
import com.nimbusds.jose.JWSHeader;
import com.nimbusds.jose.JWSSigner;
import com.nimbusds.jose.JWSVerifier;
import com.nimbusds.jose.crypto.RSASSASigner;
import com.nimbusds.jose.crypto.RSASSAVerifier;
import com.nimbusds.jwt.JWTClaimsSet;
import com.nimbusds.jwt.SignedJWT;
import com.sisla.backend.trout.features.auth.application.service.IJWTUtilityService;
import com.sisla.backend.trout.features.auth.domain.model.RoleEnum;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.security.KeyFactory;
import java.security.NoSuchAlgorithmException;
import java.security.PrivateKey;
import java.security.PublicKey;
import java.security.interfaces.RSAPrivateKey;
import java.security.interfaces.RSAPublicKey;
import java.security.spec.InvalidKeySpecException;
import java.security.spec.PKCS8EncodedKeySpec;
import java.security.spec.X509EncodedKeySpec;
import java.text.ParseException;
import java.util.Base64;
import java.util.Date;
import java.util.UUID;

/**
 * Generates and verifies RS256 JWT tokens using RSA keys cached in memory on startup.
 */
@Service
public class JWTUtilityServiceImpl implements IJWTUtilityService {

    private static final long CLOCK_SKEW_MS = 30_000L;

    private final Resource privateKeyResource;
    private final Resource publicKeyResource;
    private final String issuer;
    private final long expirationMs;

    private RSAPrivateKey privateKey;
    private RSAPublicKey publicKey;

    public JWTUtilityServiceImpl(
            @Value("${spring.jwtKeys.privateKeyPath}") Resource privateKeyResource,
            @Value("${spring.jwtKeys.publicKeyPath}") Resource publicKeyResource,
            @Value("${app.jwt.issuer:trout-backend}") String issuer,
            @Value("${app.jwt.expiration-ms:604800000}") long expirationMs) {
        this.privateKeyResource = privateKeyResource;
        this.publicKeyResource = publicKeyResource;
        this.issuer = issuer;
        this.expirationMs = expirationMs;
    }

    /**
     * Loads and caches both RSA keys from Spring {@link Resource} streams so packaged JAR execution works.
     */
    @PostConstruct
    public void initKeys() {
        try {
            KeyFactory keyFactory = KeyFactory.getInstance("RSA");

            byte[] privateDecoded = readPemBytes(privateKeyResource, "PRIVATE KEY");
            PrivateKey loadedPrivate = keyFactory.generatePrivate(new PKCS8EncodedKeySpec(privateDecoded));
            if (!(loadedPrivate instanceof RSAPrivateKey rsaPrivate)) {
                throw new IllegalStateException("La llave privada configurada no es una instancia RSAPrivateKey");
            }
            this.privateKey = rsaPrivate;

            byte[] publicDecoded = readPemBytes(publicKeyResource, "PUBLIC KEY");
            PublicKey loadedPublic = keyFactory.generatePublic(new X509EncodedKeySpec(publicDecoded));
            if (!(loadedPublic instanceof RSAPublicKey rsaPublic)) {
                throw new IllegalStateException("La llave pública configurada no es una instancia RSAPublicKey");
            }
            this.publicKey = rsaPublic;
        } catch (IOException | NoSuchAlgorithmException | InvalidKeySpecException | IllegalArgumentException ex) {
            throw new IllegalStateException("No se pudieron cargar las llaves RSA para JWT", ex);
        }
    }

    @Override
    public String generateJWT(Long idUsuario, String email, RoleEnum role) throws JOSEException {
        if (idUsuario == null || role == null) {
            throw new IllegalArgumentException("El id de usuario y el rol son obligatorios para generar el JWT");
        }
        if (this.privateKey == null) {
            throw new IllegalStateException("La llave privada RSA no ha sido inicializada");
        }

        JWSSigner signer = new RSASSASigner(this.privateKey);
        Date now = new Date();

        JWTClaimsSet claimsSet = new JWTClaimsSet.Builder()
                .subject(idUsuario.toString())
                .issuer(this.issuer)
                .jwtID(UUID.randomUUID().toString())
                .issueTime(now)
                .notBeforeTime(now)
                .expirationTime(new Date(now.getTime() + this.expirationMs))
                .claim("email", email)
                .claim("role", role.name())
                .build();

        JWSHeader header = new JWSHeader.Builder(JWSAlgorithm.RS256)
                .type(JOSEObjectType.JWT)
                .build();

        SignedJWT signedJWT = new SignedJWT(header, claimsSet);
        signedJWT.sign(signer);

        return signedJWT.serialize();
    }

    @Override
    public JWTClaimsSet parseJWT(String jwt) throws ParseException, JOSEException {
        if (jwt == null || jwt.isBlank()) {
            throw new ParseException("Token JWT vacío", 0);
        }
        if (this.publicKey == null) {
            throw new IllegalStateException("La llave pública RSA no ha sido inicializada");
        }

        SignedJWT signedJWT = SignedJWT.parse(jwt);

        // RFC 8725: Pin expected JWS algorithm before signature verification to prevent algorithm-confusion attacks.
        if (!JWSAlgorithm.RS256.equals(signedJWT.getHeader().getAlgorithm())) {
            throw new JOSEException("Algoritmo JWT no soportado");
        }

        JWSVerifier verifier = new RSASSAVerifier(this.publicKey);
        if (!signedJWT.verify(verifier)) {
            throw new JOSEException("Firma del token inválida");
        }

        JWTClaimsSet claimsSet = signedJWT.getJWTClaimsSet();

        if (!this.issuer.equals(claimsSet.getIssuer())) {
            throw new JOSEException("Emisor de token inválido");
        }

        if (claimsSet.getSubject() == null || claimsSet.getSubject().isBlank()) {
            throw new JOSEException("Subject de token faltante");
        }

        String roleClaim = claimsSet.getStringClaim("role");
        if (roleClaim == null || roleClaim.isBlank()) {
            throw new JOSEException("Rol de token faltante");
        }
        try {
            RoleEnum.valueOf(roleClaim);
        } catch (IllegalArgumentException ex) {
            throw new JOSEException("Rol de token inválido", ex);
        }

        long nowMillis = System.currentTimeMillis();
        Date expirationTime = claimsSet.getExpirationTime();
        if (expirationTime == null || expirationTime.getTime() + CLOCK_SKEW_MS < nowMillis) {
            throw new JOSEException("Token expirado");
        }

        Date notBeforeTime = claimsSet.getNotBeforeTime();
        if (notBeforeTime != null && notBeforeTime.getTime() - CLOCK_SKEW_MS > nowMillis) {
            throw new JOSEException("Token aún no es válido");
        }

        return claimsSet;
    }

    private byte[] readPemBytes(Resource resource, String pemLabel) throws IOException {
        byte[] keyBytes;
        try (InputStream is = resource.getInputStream()) {
            keyBytes = is.readAllBytes();
        }
        String pemContent = new String(keyBytes, StandardCharsets.UTF_8)
                .replace("-----BEGIN " + pemLabel + "-----", "")
                .replace("-----END " + pemLabel + "-----", "")
                .replaceAll("\\s", "");
        return Base64.getDecoder().decode(pemContent);
    }
}
