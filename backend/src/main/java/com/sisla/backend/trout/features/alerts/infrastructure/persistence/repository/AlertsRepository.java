package com.sisla.backend.trout.features.alerts.infrastructure.persistence.repository;

import com.sisla.backend.trout.features.alerts.infrastructure.persistence.entity.AlertaEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AlertsRepository extends JpaRepository<AlertaEntity, Long> {

    @Query("SELECT f FROM AlertaEntity f ORDER BY f.fecha DESC")
    List<AlertaEntity> findAllByFechaDesc();
}
