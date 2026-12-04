package com.sisla.backend.trout.features.alerts.application.service;

import com.sisla.backend.trout.features.alerts.application.dto.AlertaDTO;
import com.sisla.backend.trout.features.alerts.infrastructure.persistence.entity.AlertaEntity;
import com.sisla.backend.trout.features.alerts.infrastructure.persistence.repository.AlertsRepository;
import com.sisla.backend.trout.shared.exception.ResourceNotFoundException;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AlertsService {

    private final AlertsRepository alertsRepository;

    public AlertsService(AlertsRepository alertsRepository) {
        this.alertsRepository = alertsRepository;
    }

    public List<AlertaDTO> obtenerAlertas() {
        return alertsRepository.findAllByFechaDesc().stream().map(this::toDTO).toList();
    }

    public AlertaDTO obtenerAlertaPorId(Long id) {
        AlertaEntity alerta = alertsRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Alerta no encontrada con id: " + id));
        return toDTO(alerta);
    }

    public AlertaDTO crearAlerta(AlertaDTO alertaDTO) {
        AlertaEntity alerta = AlertaEntity.builder()
                .titulo(alertaDTO.getTitulo())
                .descripcion(alertaDTO.getDescripcion())
                .fecha(alertaDTO.getFecha())
                .tipo(alertaDTO.getTipo())
                .estado(alertaDTO.getEstado())
                .destacada(alertaDTO.isDestacada())
                .build();
        return toDTO(alertsRepository.save(alerta));
    }

    public AlertaDTO actualizarAlerta(Long id, AlertaDTO alertaDTO) {
        AlertaEntity alertaExistente = alertsRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Alerta no encontrada con id: " + id));

        alertaExistente.setTitulo(alertaDTO.getTitulo());
        alertaExistente.setDescripcion(alertaDTO.getDescripcion());
        alertaExistente.setFecha(alertaDTO.getFecha());
        alertaExistente.setTipo(alertaDTO.getTipo());
        alertaExistente.setEstado(alertaDTO.getEstado());
        alertaExistente.setDestacada(alertaDTO.isDestacada());

        return toDTO(alertsRepository.save(alertaExistente));
    }

    public void borrarAlerta(Long id) {
        if (!alertsRepository.existsById(id)) {
            throw new ResourceNotFoundException("Alerta no encontrada con id: " + id);
        }
        alertsRepository.deleteById(id);
    }

    private AlertaDTO toDTO(AlertaEntity alerta) {
        return new AlertaDTO(
                alerta.getId(),
                alerta.getTitulo(),
                alerta.getDescripcion(),
                alerta.getFecha(),
                alerta.getTipo(),
                alerta.getEstado(),
                alerta.isDestacada()
        );
    }
}
