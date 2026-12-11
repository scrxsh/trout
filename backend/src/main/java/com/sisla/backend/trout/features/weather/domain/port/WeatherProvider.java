package com.sisla.backend.trout.features.weather.domain.port;

import com.sisla.backend.trout.features.weather.application.dto.WeatherDTO;

public interface WeatherProvider {

    WeatherDTO fetchCurrentWeather();
}
