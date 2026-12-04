package com.sisla.backend.trout.features.feed.infrastructure.persistence.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Entity
@Table(name = "noticias", catalog = "feed")
@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class NoticiaEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 230)
    private String titulo;

    @Column(nullable = false, length = 350)
    private String descripcion;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String contenido;

    @Column(name = "url_img", nullable = false)
    private String urlImg;

    @Column(nullable = false)
    private LocalDate fecha;
}
