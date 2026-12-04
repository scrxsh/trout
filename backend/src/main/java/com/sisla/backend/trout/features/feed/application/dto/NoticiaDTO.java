package com.sisla.backend.trout.features.feed.application.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class NoticiaDTO {

    private Long id;

    @NotBlank(message = "El título es obligatorio")
    @Size(max = 230, message = "El título no puede superar los 230 caracteres")
    private String titulo;

    @NotBlank(message = "La descripción es obligatoria")
    @Size(max = 350, message = "La descripción no puede superar los 350 caracteres")
    private String descripcion;

    @NotBlank(message = "El contenido es obligatorio")
    private String contenido;

    @NotBlank(message = "La URL de imagen es obligatoria")
    @Size(max = 255, message = "La URL de imagen no puede superar los 255 caracteres")
    private String urlImg;

    @NotNull(message = "La fecha es obligatoria")
    private LocalDate fecha;
}
