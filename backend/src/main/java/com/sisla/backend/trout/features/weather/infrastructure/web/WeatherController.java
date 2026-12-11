package com.sisla.backend.trout.features.weather.infrastructure.web;

import com.sisla.backend.trout.features.weather.application.dto.WeatherDTO;
import com.sisla.backend.trout.features.weather.application.service.WeatherService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("${URL_API}weather")
public class WeatherController {

    private final WeatherService weatherService;

    public WeatherController(WeatherService weatherService) {
        this.weatherService = weatherService;
    }

    @GetMapping("/current")
    public ResponseEntity<WeatherDTO> getCurrentWeather(@RequestParam(name = "refresh", defaultValue = "false") boolean refresh) {
        return ResponseEntity.ok(weatherService.getCurrentWeather(refresh));
    }
}
