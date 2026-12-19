package com.sisla.backend.trout.features.weather.infrastructure.provider;

import com.sisla.backend.trout.features.weather.application.dto.WeatherDTO;
import com.sisla.backend.trout.features.weather.domain.model.WmoWeatherCondition;
import com.sisla.backend.trout.features.weather.domain.port.WeatherProvider;
import com.sisla.backend.trout.shared.exception.ExternalServiceException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.client.WebClientException;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.time.Clock;
import java.time.Duration;
import java.util.concurrent.TimeoutException;

@Component
public class OpenMeteoWeatherProvider implements WeatherProvider {

    static final String CURRENT_FIELDS =
            "temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,is_day";
    private static final Duration REQUEST_TIMEOUT = Duration.ofSeconds(8);

    private final WebClient webClient;
    private final ObjectMapper objectMapper;
    private final Clock clock;
    private final double latitude;
    private final double longitude;
    private final String timezone;
    private final String locationName;

    @Autowired
    public OpenMeteoWeatherProvider(
            ObjectMapper objectMapper,
            @Value("${app.weather.base-url:https://api.open-meteo.com}") String baseUrl,
            @Value("${app.weather.latitude:5.6186}") double latitude,
            @Value("${app.weather.longitude:-73.8164}") double longitude,
            @Value("${app.weather.timezone:America/Bogota}") String timezone,
            @Value("${app.weather.location-name:Chiquinquirá, Colombia}") String locationName) {
        this(
                WebClient.builder()
                        .baseUrl(baseUrl)
                        .defaultHeader("User-Agent", "MiAppTrout/1.0 (unisangil)")
                        .build(),
                objectMapper,
                Clock.systemUTC(),
                latitude,
                longitude,
                timezone,
                locationName
        );
    }

    OpenMeteoWeatherProvider(
            WebClient webClient,
            ObjectMapper objectMapper,
            Clock clock,
            double latitude,
            double longitude,
            String timezone,
            String locationName) {
        this.webClient = webClient;
        this.objectMapper = objectMapper;
        this.clock = clock;
        this.latitude = latitude;
        this.longitude = longitude;
        this.timezone = timezone;
        this.locationName = locationName;
    }

    @Override
    public WeatherDTO fetchCurrentWeather() {
        try {
            String responseBody = webClient.get()
                    .uri(uriBuilder -> uriBuilder
                            .path("/v1/forecast")
                            .queryParam("latitude", latitude)
                            .queryParam("longitude", longitude)
                            .queryParam("current", CURRENT_FIELDS)
                            .queryParam("timezone", timezone)
                            .build())
                    .retrieve()
                    .bodyToMono(String.class)
                    .timeout(REQUEST_TIMEOUT)
                    .onErrorMap(
                            TimeoutException.class,
                            ex -> new ExternalServiceException(
                                    "Tiempo de espera agotado al consultar el servicio meteorológico",
                                    ex
                            )
                    )
                    .block();

            if (responseBody == null || responseBody.isBlank()) {
                throw new ExternalServiceException("Respuesta vacía del servicio meteorológico");
            }

            JsonNode root = objectMapper.readTree(responseBody);
            JsonNode current = root.get("current");
            if (current == null || !current.isObject()) {
                throw new ExternalServiceException("Formato inválido en la respuesta del servicio meteorológico");
            }

            validateRequiredFields(current);

            int weatherCode = current.get("weather_code").asInt();
            boolean isDay = current.get("is_day").asInt() == 1;
            WmoWeatherCondition condition = WmoWeatherCondition.fromCode(weatherCode);

            int temperatureC = (int) Math.round(current.get("temperature_2m").asDouble());
            int apparentTemperatureC = (int) Math.round(current.get("apparent_temperature").asDouble());
            int humidityPct = (int) Math.round(current.get("relative_humidity_2m").asDouble());
            double precipitationMm = Math.round(current.get("precipitation").asDouble() * 10.0) / 10.0;
            int windSpeedKmh = (int) Math.round(current.get("wind_speed_10m").asDouble());
            String observedAt = current.get("time").asString();

            return new WeatherDTO(
                    locationName,
                    temperatureC,
                    apparentTemperatureC,
                    humidityPct,
                    precipitationMm,
                    windSpeedKmh,
                    weatherCode,
                    isDay,
                    condition.label(),
                    observedAt,
                    clock.instant()
            );
        } catch (WebClientException | JacksonException ex) {
            throw new ExternalServiceException("Error al consultar el servicio meteorológico", ex);
        }
    }

    private static void validateRequiredFields(JsonNode current) {
        String[] numericFields = {
                "temperature_2m",
                "apparent_temperature",
                "relative_humidity_2m",
                "precipitation",
                "weather_code",
                "wind_speed_10m",
                "is_day"
        };
        for (String field : numericFields) {
            JsonNode node = current.get(field);
            if (node == null || node.isNull() || !node.isNumber()) {
                throw new ExternalServiceException("Campo meteorológico inválido o faltante: " + field);
            }
        }
        JsonNode timeNode = current.get("time");
        if (timeNode == null || timeNode.isNull() || !timeNode.isString() || timeNode.asString().isBlank()) {
            throw new ExternalServiceException("Campo meteorológico inválido o faltante: time");
        }
    }
}
