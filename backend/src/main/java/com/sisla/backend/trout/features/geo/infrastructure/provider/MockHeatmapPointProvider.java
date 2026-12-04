package com.sisla.backend.trout.features.geo.infrastructure.provider;

import com.sisla.backend.trout.features.geo.domain.port.HeatmapPointProvider;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.ThreadLocalRandom;

/**
 * Synthetic heatmap provider centered around Chiquinquirá until spatial event persistence is added.
 */
@Component
public class MockHeatmapPointProvider implements HeatmapPointProvider {

    private static final double CHIQUINQUIRA_LAT = 5.617;
    private static final double CHIQUINQUIRA_LON = -73.817;
    private static final double COORDINATE_SPREAD = 0.026;
    private static final int POINT_COUNT = 500;

    @Override
    public List<double[]> getHeatmapPoints() {
        List<double[]> points = new ArrayList<>(POINT_COUNT);
        ThreadLocalRandom random = ThreadLocalRandom.current();

        for (int i = 0; i < POINT_COUNT; i++) {
            double lat = CHIQUINQUIRA_LAT + (random.nextDouble() - 0.5) * COORDINATE_SPREAD;
            double lon = CHIQUINQUIRA_LON + (random.nextDouble() - 0.5) * COORDINATE_SPREAD;
            double intensity = 0.4 + (random.nextDouble() * 0.9);
            points.add(new double[]{lat, lon, intensity});
        }

        return points;
    }
}
