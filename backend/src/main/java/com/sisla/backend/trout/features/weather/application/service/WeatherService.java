package com.sisla.backend.trout.features.weather.application.service;

import com.sisla.backend.trout.features.weather.application.dto.WeatherDTO;
import com.sisla.backend.trout.features.weather.domain.port.WeatherProvider;
import com.sisla.backend.trout.shared.exception.ExternalServiceException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.time.Clock;
import java.time.Duration;

@Slf4j
@Service
public class WeatherService {

    private final WeatherProvider weatherProvider;
    private final Clock clock;
    private final long cacheTtlMs;
    private final Object cacheLock = new Object();

    private volatile WeatherDTO cachedWeather;

    @Autowired
    public WeatherService(
            WeatherProvider weatherProvider,
            @Value("${app.weather.cache-ttl-ms:600000}") long cacheTtlMs) {
        this(weatherProvider, Clock.systemUTC(), cacheTtlMs);
    }

    WeatherService(WeatherProvider weatherProvider, Clock clock, long cacheTtlMs) {
        this.weatherProvider = weatherProvider;
        this.clock = clock;
        this.cacheTtlMs = cacheTtlMs;
    }

    public WeatherDTO getCurrentWeather(boolean forceRefresh) {
        WeatherDTO current = cachedWeather;
        if (!forceRefresh && isFresh(current)) {
            return current;
        }

        synchronized (cacheLock) {
            current = cachedWeather;
            if (!forceRefresh && isFresh(current)) {
                return current;
            }

            try {
                WeatherDTO updated = weatherProvider.fetchCurrentWeather();
                cachedWeather = updated;
                return updated;
            } catch (ExternalServiceException ex) {
                if (current != null) {
                    log.warn("No se pudo actualizar el clima desde Open-Meteo; se devuelve la caché previa: {}", ex.getMessage());
                    return current;
                }
                throw ex;
            }
        }
    }

    private boolean isFresh(WeatherDTO weather) {
        if (weather == null || weather.fetchedAt() == null || cacheTtlMs <= 0) {
            return false;
        }
        long elapsedMs = Duration.between(weather.fetchedAt(), clock.instant()).toMillis();
        return elapsedMs >= 0 && elapsedMs < cacheTtlMs;
    }
}
