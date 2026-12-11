export interface ChiquinquiraWeather {
  location: string;
  temperatureC: number;
  apparentTemperatureC: number;
  humidityPct: number;
  precipitationMm: number;
  windSpeedKmh: number;
  weatherCode: number;
  isDay: boolean;
  conditionLabel: string;
  observedAt: string;
  fetchedAt: string;
}

export function resolveWeatherIcon(weatherCode: number, isDay: boolean): string {
  switch (weatherCode) {
    case 0:
      return isDay ? 'sunny' : 'clear_night';
    case 1:
    case 2:
      return isDay ? 'partly_cloudy_day' : 'partly_cloudy_night';
    case 3:
      return 'cloud';
    case 45:
    case 48:
      return 'foggy';
    case 51:
    case 53:
    case 55:
    case 56:
    case 57:
      return 'rainy_light';
    case 61:
    case 63:
    case 66:
    case 80:
    case 81:
      return 'rainy';
    case 65:
    case 67:
    case 82:
      return 'rainy_heavy';
    case 71:
    case 73:
    case 75:
    case 77:
    case 85:
    case 86:
      return 'ac_unit';
    case 95:
    case 96:
    case 97:
    case 99:
      return 'thunderstorm';
    default:
      return 'cloud';
  }
}
