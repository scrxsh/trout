package com.sisla.backend.trout.features.geo.infrastructure.web;

import com.sisla.backend.trout.features.geo.application.service.GeoService;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("${URL_API}geolocation")
public class GeoController {

    private final GeoService geoService;

    public GeoController(GeoService geoService) {
        this.geoService = geoService;
    }

    @GetMapping(value = "/buscar", produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<String> search(@RequestParam String query) {
        return ResponseEntity.ok(geoService.searchLocation(query));
    }

    @GetMapping("/heatmap")
    public ResponseEntity<List<double[]>> getHeatmap() {
        return ResponseEntity.ok(geoService.getHeatmapPoints());
    }
}
