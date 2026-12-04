package com.sisla.backend.trout.features.auth.infrastructure.persistence.repository;

import com.sisla.backend.trout.features.auth.domain.model.RoleEnum;
import com.sisla.backend.trout.features.auth.infrastructure.persistence.entity.RoleEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface RoleRepository extends JpaRepository<RoleEntity, Long> {
    Optional<RoleEntity> findByName(RoleEnum name);
}
