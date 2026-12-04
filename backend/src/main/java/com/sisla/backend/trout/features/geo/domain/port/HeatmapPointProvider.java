package com.sisla.backend.trout.features.geo.domain.port;

import java.util.List;

/**
 * Domain port for supplying epidemiological heatmap coordinates [lat, lon, intensity].
 * Allows replacing the mock generator with spatial persistence (PostGIS + Redis) without touching callers.
 */
public interface HeatmapPointProvider {

    List<double[]> getHeatmapPoints();
}
