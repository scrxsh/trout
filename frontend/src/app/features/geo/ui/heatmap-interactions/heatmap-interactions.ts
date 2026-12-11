import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { SkeletonLoader } from '@shared/index';
import { GeoStateService } from '../../data-access/geo-state.service';
import { Heatmap } from '../heatmap/heatmap';

const SECTOR_COORDS: Record<string, { lng: number; lat: number }> = {
  centro: { lng: -73.8164, lat: 5.6186 },
  norte: { lng: -73.8191, lat: 5.6222 },
  pola: { lng: -73.8142, lat: 5.6175 },
  sucre: { lng: -73.8198, lat: 5.6141 },
  rio: { lng: -73.8128, lat: 5.6169 },
};

@Component({
  selector: 'app-heatmap-interactions',
  imports: [Heatmap, SkeletonLoader],
  templateUrl: './heatmap-interactions.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './heatmap-interactions.css',
})
export class HeatmapInteractions {
  protected readonly geoState = inject(GeoStateService);
  readonly mostrarCapas = signal(false);

  protected onSearchInput(value: string): void {
    this.geoState.searchQuery.set(value);
    const normalized = value.trim().toLowerCase();
    const match = Object.entries(SECTOR_COORDS).find(([key]) => normalized.includes(key));
    if (match) {
      this.geoState.focusOn({ ...match[1], zoom: 16, label: match[0] });
    }
  }
}
