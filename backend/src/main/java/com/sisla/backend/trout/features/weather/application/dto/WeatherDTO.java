package com.sisla.backend.trout.features.weather.application.dto;

import java.time.Instant;

public record WeatherDTO(
        String location,
        int temperatureC,
        int apparentTemperatureC,
        int humidityPct,
        double precipitationMm,
        int windSpeedKmh,
        int weatherCode,
        boolean isDay,
        String conditionLabel,
        String observedAt,
        Instant fetchedAt
) {
}
