package com.sisla.backend.trout.features.auth.infrastructure.security;

import com.nimbusds.jose.JOSEException;
import com.nimbusds.jwt.JWTClaimsSet;
import com.sisla.backend.trout.features.auth.application.service.IJWTUtilityService;
import com.sisla.backend.trout.features.auth.domain.model.RoleEnum;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.jspecify.annotations.NonNull;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.context.SecurityContextHolderStrategy;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.text.ParseException;
import java.util.List;
import java.util.Set;

/**
 * Validates Bearer RS256 tokens and populates Spring SecurityContext with the user's ROLE authority.
 * Registered exclusively in {@link SecurityConfig} (not as a Spring bean) to prevent duplicate servlet execution.
 */
public class JWTAuthorizationFilter extends OncePerRequestFilter {

    private static final Logger log = LoggerFactory.getLogger(JWTAuthorizationFilter.class);
    private static final String BEARER_PREFIX = "Bearer ";

    private final IJWTUtilityService jwtUtilityService;
    private final AuthenticationEntryPoint authenticationEntryPoint;
    private final Set<String> publicPaths;
    private final SecurityContextHolderStrategy securityContextHolderStrategy =
            SecurityContextHolder.getContextHolderStrategy();

    public JWTAuthorizationFilter(
            IJWTUtilityService jwtUtilityService,
            AuthenticationEntryPoint authenticationEntryPoint,
            Set<String> publicPaths) {
        this.jwtUtilityService = jwtUtilityService;
        this.authenticationEntryPoint = authenticationEntryPoint;
        this.publicPaths = Set.copyOf(publicPaths);
    }

    @Override
    protected boolean shouldNotFilter(@NonNull HttpServletRequest request) {
        if (HttpMethod.OPTIONS.matches(request.getMethod())) {
            return true;
        }
        return publicPaths.contains(request.getServletPath())
                || publicPaths.contains(request.getRequestURI());
    }

    @Override
    protected void doFilterInternal(
            @NonNull HttpServletRequest request,
            @NonNull HttpServletResponse response,
            @NonNull FilterChain filterChain) throws ServletException, IOException {
        String header = request.getHeader(HttpHeaders.AUTHORIZATION);

        if (header == null || !header.startsWith(BEARER_PREFIX)) {
            filterChain.doFilter(request, response);
            return;
        }

        String token = header.substring(BEARER_PREFIX.length()).trim();
        if (token.isEmpty()) {
            securityContextHolderStrategy.clearContext();
            authenticationEntryPoint.commence(
                    request,
                    response,
                    new BadCredentialsException("Token Bearer vacío")
            );
            return;
        }

        try {
            JWTClaimsSet claims = jwtUtilityService.parseJWT(token);
            String roleClaim = claims.getStringClaim("role");
            if (roleClaim == null || roleClaim.isBlank()) {
                throw new JOSEException("Rol de token faltante");
            }
            RoleEnum role = RoleEnum.valueOf(roleClaim);

            List<SimpleGrantedAuthority> authorities = List.of(
                    new SimpleGrantedAuthority("ROLE_" + role.name())
            );
            UsernamePasswordAuthenticationToken authentication = UsernamePasswordAuthenticationToken.authenticated(
                    claims.getSubject(),
                    null,
                    authorities
            );
            authentication.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));

            SecurityContext context = securityContextHolderStrategy.createEmptyContext();
            context.setAuthentication(authentication);
            securityContextHolderStrategy.setContext(context);
        } catch (JOSEException | ParseException | IllegalArgumentException ex) {
            securityContextHolderStrategy.clearContext();
            log.debug("Autenticación JWT rechazada en {}: {}", request.getRequestURI(), ex.getMessage());
            authenticationEntryPoint.commence(
                    request,
                    response,
                    new BadCredentialsException("Token JWT inválido o expirado", ex)
            );
            return;
        }

        filterChain.doFilter(request, response);
    }
}
