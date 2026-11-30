import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { injectApiEndpoint } from '@core/config/api.tokens';

/** `[latitude, longitude, intensity]` point returned by the heatmap endpoint. */
export type HeatmapPoint = [number, number, number];

/** Data-access service for geolocation and heatmap endpoints. */
@Injectable({
  providedIn: 'root',
})
export class GeoApiService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = injectApiEndpoint('geolocation');

  getHeatmapPoints(): Observable<HeatmapPoint[]> {
    return this.http.get<HeatmapPoint[]>(`${this.apiUrl}/heatmap`);
  }
}
