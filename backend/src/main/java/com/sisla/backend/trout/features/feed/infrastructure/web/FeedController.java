package com.sisla.backend.trout.features.feed.infrastructure.web;

import com.sisla.backend.trout.features.feed.application.dto.NoticiaDTO;
import com.sisla.backend.trout.features.feed.application.service.FeedService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("${URL_API}feed")
public class FeedController {

    private final FeedService feedService;

    public FeedController(FeedService feedService) {
        this.feedService = feedService;
    }

    @GetMapping("/all")
    public ResponseEntity<List<NoticiaDTO>> getAllNews() {
        return ResponseEntity.ok(feedService.obtenerNoticias());
    }

    @GetMapping("/noticia/{id}")
    public ResponseEntity<NoticiaDTO> getNewsById(@PathVariable Long id) {
        return ResponseEntity.ok(feedService.obtenerNoticiaPorId(id));
    }

    @PostMapping("/crear")
    public ResponseEntity<NoticiaDTO> createNews(@Valid @RequestBody NoticiaDTO noticiaDTO) {
        return new ResponseEntity<>(feedService.crearNoticia(noticiaDTO), HttpStatus.CREATED);
    }

    @PostMapping("/crear/lista")
    public ResponseEntity<List<NoticiaDTO>> createNewsBatch(@RequestBody List<@Valid NoticiaDTO> noticiasDTO) {
        List<NoticiaDTO> noticiasCreadas = noticiasDTO.stream().map(feedService::crearNoticia).toList();
        return new ResponseEntity<>(noticiasCreadas, HttpStatus.CREATED);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteNews(@PathVariable Long id) {
        feedService.borrarNoticia(id);
        return ResponseEntity.noContent().build();
    }
}
