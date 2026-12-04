package com.sisla.backend.trout.features.auth.infrastructure.config;

import com.sisla.backend.trout.features.auth.domain.model.RoleEnum;
import com.sisla.backend.trout.features.auth.infrastructure.persistence.entity.RoleEntity;
import com.sisla.backend.trout.features.auth.infrastructure.persistence.repository.RoleRepository;
import lombok.extern.slf4j.Slf4j;
import org.jspecify.annotations.NonNull;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

/**
 * Seeds default RBAC roles into the auth database on startup if missing.
 */
@Slf4j
@Component
public class RoleDataInitializer implements ApplicationRunner {

    private final RoleRepository roleRepository;

    public RoleDataInitializer(RoleRepository roleRepository) {
        this.roleRepository = roleRepository;
    }

    @Override
    public void run(@NonNull ApplicationArguments args) {
        for (RoleEnum roleEnum : RoleEnum.values()) {
            if (roleRepository.findByName(roleEnum).isEmpty()) {
                roleRepository.save(new RoleEntity(roleEnum));
                log.info("Seeded missing role: {}", roleEnum.name());
            }
        }
    }
}
