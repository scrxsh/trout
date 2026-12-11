import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { GeoStateService } from './data-access/geo-state.service';
import { AsideHeatmap } from './ui/aside-heatmap/aside-heatmap';
import { HeatmapInteractions } from './ui/heatmap-interactions/heatmap-interactions';

@Component({
  selector: 'app-geo',
  imports: [HeatmapInteractions, AsideHeatmap],
  templateUrl: './geo.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './geo.css',
})
export class Geo {
  protected readonly geoState = inject(GeoStateService);

  get mostrarFiltros() {
    return this.geoState.mostrarFiltros;
  }

  get selectedDisease() {
    return this.geoState.selectedDisease;
  }

  get selectedPeriod() {
    return this.geoState.selectedPeriod;
  }

  get activeFiltersCount() {
    return this.geoState.activeFiltersCount;
  }

  clearFilters(): void {
    this.geoState.clearFilters();
  }
}
