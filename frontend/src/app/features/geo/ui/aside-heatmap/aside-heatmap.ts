import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { StatusBadge } from '@shared/index';
import { GeoStateService } from '../../data-access/geo-state.service';
import { Zone } from './distribution-models';

const ZONE_CENTERS: Record<number, { lng: number; lat: number }> = {
  1: { lng: -73.8191, lat: 5.6222 },
  2: { lng: -73.8142, lat: 5.6175 },
  3: { lng: -73.8198, lat: 5.6141 },
};

@Component({
  selector: 'app-aside-heatmap',
  imports: [CommonModule, StatusBadge],
  templateUrl: './aside-heatmap.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './aside-heatmap.css',
})
export class AsideHeatmap {
  private readonly geoState = inject(GeoStateService);

  focusZone(zone: Zone): void {
    const coords = ZONE_CENTERS[zone.id];
    if (coords) {
      this.geoState.focusOn({ ...coords, zoom: 16.2, label: zone.name });
    }
  }

  colorZoneState: Record<string, string> = {
    'Monitoreado': 'bg-status-info',
    'Atención inmediata': 'bg-status-warning',
    'Controlado': 'bg-status-success',
  };

  spanZone: Record<string, string> = {
    'Monitoreado': 'bg-status-info-container text-on-status-info-container',
    'Atención inmediata': 'bg-status-warning-container text-on-status-warning-container',
    'Controlado': 'bg-status-success-container text-on-status-success-container',
  };

  zones: Zone[] = [
    {
      "id": 1,
      "alerts": 102,
      "name": "Jardín del Norte",
      "state": "Monitoreado",
      "neighborhoods": [
        "Antonia Santos",
        "Bellavista",
        "Comfaboy",
        "Cooeducadores"
      ]
    },
    {
      "id": 2,
      "alerts": 400,
      "name": "La Pola",
      "state": "Atención inmediata",
      "neighborhoods": [
        "Cerros de la Alameda",
        "La Colina",
        "La Montaña",
        "La Pola"
      ]
    },
    {
      "id": 3,
      "alerts": 20,
      "name": "Sucre",
      "state": "Controlado",
      "neighborhoods": [
        "Belencito",
        "Entre Ríos",
        "La Hacienda",
        "Primavera"
      ]
    }
  ]
}
