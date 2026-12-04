package com.sisla.backend.trout.features.alerts.infrastructure.web;

import com.sisla.backend.trout.features.alerts.application.dto.AlertaDTO;
import com.sisla.backend.trout.features.alerts.application.service.AlertsService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("${URL_API}alertas")
public class AlertsController {

    private final AlertsService alertsService;

    public AlertsController(AlertsService alertsService) {
        this.alertsService = alertsService;
    }

    @GetMapping("/all")
    public ResponseEntity<List<AlertaDTO>> getAllAlerts() {
        return ResponseEntity.ok(alertsService.obtenerAlertas());
    }

    @GetMapping("/alerta/{id}")
    public ResponseEntity<AlertaDTO> getAlertById(@PathVariable Long id) {
        return ResponseEntity.ok(alertsService.obtenerAlertaPorId(id));
    }

    @PostMapping("/crear")
    public ResponseEntity<AlertaDTO> createAlert(@Valid @RequestBody AlertaDTO alertaDTO) {
        return new ResponseEntity<>(alertsService.crearAlerta(alertaDTO), HttpStatus.CREATED);
    }

    @PostMapping("/crear/lista")
    public ResponseEntity<List<AlertaDTO>> createAlerts(@RequestBody List<@Valid AlertaDTO> alertasDTO) {
        List<AlertaDTO> alertasCreadas = alertasDTO.stream().map(alertsService::crearAlerta).toList();
        return new ResponseEntity<>(alertasCreadas, HttpStatus.CREATED);
    }

    @PutMapping("/actualizar/{id}")
    public ResponseEntity<AlertaDTO> updateAlert(@PathVariable Long id, @Valid @RequestBody AlertaDTO alertaDTO) {
        return ResponseEntity.ok(alertsService.actualizarAlerta(id, alertaDTO));
    }

    @DeleteMapping("/borrar/{id}")
    public ResponseEntity<Void> deleteAlert(@PathVariable Long id) {
        alertsService.borrarAlerta(id);
        return ResponseEntity.noContent().build();
    }
}
