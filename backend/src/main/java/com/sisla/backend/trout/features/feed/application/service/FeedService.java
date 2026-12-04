package com.sisla.backend.trout.features.feed.application.service;

import com.sisla.backend.trout.features.feed.application.dto.NoticiaDTO;
import com.sisla.backend.trout.features.feed.infrastructure.persistence.entity.NoticiaEntity;
import com.sisla.backend.trout.features.feed.infrastructure.persistence.repository.FeedRepository;
import com.sisla.backend.trout.shared.exception.ResourceNotFoundException;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class FeedService {

    private final FeedRepository feedRepository;

    public FeedService(FeedRepository feedRepository) {
        this.feedRepository = feedRepository;
    }

    public List<NoticiaDTO> obtenerNoticias() {
        return feedRepository.findAllByFechaDesc().stream().map(this::toDTO).toList();
    }

    public NoticiaDTO obtenerNoticiaPorId(Long id) {
        NoticiaEntity noticia = feedRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Noticia no encontrada con id: " + id));
        return toDTO(noticia);
    }

    public NoticiaDTO crearNoticia(NoticiaDTO noticiaDTO) {
        NoticiaEntity noticia = NoticiaEntity.builder()
                .titulo(noticiaDTO.getTitulo())
                .descripcion(noticiaDTO.getDescripcion())
                .contenido(noticiaDTO.getContenido())
                .urlImg(noticiaDTO.getUrlImg())
                .fecha(noticiaDTO.getFecha())
                .build();
        return toDTO(feedRepository.save(noticia));
    }

    public void borrarNoticia(Long id) {
        if (!feedRepository.existsById(id)) {
            throw new ResourceNotFoundException("Noticia no encontrada con id: " + id);
        }
        feedRepository.deleteById(id);
    }

    private NoticiaDTO toDTO(NoticiaEntity noticia) {
        return new NoticiaDTO(
                noticia.getId(),
                noticia.getTitulo(),
                noticia.getDescripcion(),
                noticia.getContenido(),
                noticia.getUrlImg(),
                noticia.getFecha()
        );
    }
}
