package com.sisla.backend.trout.features.weather.domain.model;

public record WmoWeatherCondition(String label) {

    public static WmoWeatherCondition fromCode(int code) {
        return switch (code) {
            case 0 -> new WmoWeatherCondition("Despejado");
            case 1 -> new WmoWeatherCondition("Mayormente despejado");
            case 2 -> new WmoWeatherCondition("Parcialmente nublado");
            case 3 -> new WmoWeatherCondition("Nublado");
            case 45, 48 -> new WmoWeatherCondition("Niebla");
            case 51, 53, 55, 56, 57 -> new WmoWeatherCondition("Llovizna");
            case 61, 63, 66 -> new WmoWeatherCondition("Lluvia");
            case 65, 67 -> new WmoWeatherCondition("Lluvia fuerte");
            case 71, 73, 75, 77, 85, 86 -> new WmoWeatherCondition("Nieve / Granizo");
            case 80, 81 -> new WmoWeatherCondition("Chubascos");
            case 82 -> new WmoWeatherCondition("Chubascos fuertes");
            case 95, 96, 97, 99 -> new WmoWeatherCondition("Tormenta eléctrica");
            default -> new WmoWeatherCondition("Nublado");
        };
    }
}
