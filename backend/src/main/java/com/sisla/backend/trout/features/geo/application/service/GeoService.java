package com.sisla.backend.trout.features.geo.application.service;

import com.sisla.backend.trout.features.geo.domain.port.HeatmapPointProvider;
import com.sisla.backend.trout.shared.exception.ExternalServiceException;
import com.sisla.backend.trout.shared.exception.ResourceNotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.client.WebClientException;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.util.List;

@Service
public class GeoService {

    private final HeatmapPointProvider heatmapPointProvider;
    private final WebClient httpClient;
    private final ObjectMapper objectMapper;

    @Autowired
    public GeoService(HeatmapPointProvider heatmapPointProvider, ObjectMapper objectMapper) {
        this(
                heatmapPointProvider,
                WebClient.builder()
                        .baseUrl("https://nominatim.openstreetmap.org")
                        .defaultHeader("User-Agent", "MiAppTrout/1.0 (unisangil)")
                        .build(),
                objectMapper
        );
    }

    GeoService(HeatmapPointProvider heatmapPointProvider, WebClient httpClient, ObjectMapper objectMapper) {
        this.heatmapPointProvider = heatmapPointProvider;
        this.httpClient = httpClient;
        this.objectMapper = objectMapper;
    }

    public List<double[]> getHeatmapPoints() {
        return heatmapPointProvider.getHeatmapPoints();
    }

    public String searchLocation(String query) {
        if (query == null || query.isBlank()) {
            throw new IllegalArgumentException("El parámetro query es obligatorio");
        }
        String trimmedQuery = query.trim();

        try {
            String responseBody = httpClient.get()
                    .uri(uriBuilder -> uriBuilder
                            .path("/search")
                            .queryParam("format", "json")
                            .queryParam("q", trimmedQuery)
                            .queryParam("limit", 1)
                            .build())
                    .retrieve()
                    .bodyToMono(String.class)
                    .block();

            if (responseBody == null || responseBody.isBlank()) {
                throw new ExternalServiceException("Respuesta vacía del servicio de geolocalización");
            }

            JsonNode root = objectMapper.readTree(responseBody);
            if (!root.isArray() || root.isEmpty()) {
                throw new ResourceNotFoundException("Ubicación no encontrada para: " + trimmedQuery);
            }

            return objectMapper.writeValueAsString(root.get(0));
        } catch (WebClientException | JacksonException ex) {
            throw new ExternalServiceException("Error al consultar el servicio de geolocalización", ex);
        }
    }
}
