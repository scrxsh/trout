import { isPlatformBrowser } from '@angular/common';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  PLATFORM_ID,
  effect,
  inject,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import type * as LeafletNamespace from 'leaflet';
import { catchError, of } from 'rxjs';
import { GeoApiService, HeatmapPoint } from '../../data-access/geo-api.service';
import { GeoStateService } from '../../data-access/geo-state.service';
import { type LeafletLib, LeafletService } from '../../data-access/leaflet.service';

interface HotspotMarkerSpec {
  lat: number;
  lng: number;
  title: string;
  cases: number;
  severity: 'critical' | 'warning' | 'moderate' | 'low';
}

interface HospitalMarkerSpec {
  lat: number;
  lng: number;
  title: string;
  status: string;
  detail: string;
}

const CHIQUINQUIRA_CENTER: [number, number] = [5.6186, -73.8164];

const FALLBACK_HEATMAP_POINTS: readonly HeatmapPoint[] = [
  [5.6186, -73.8164, 0.92],
  [5.6194, -73.8152, 0.78],
  [5.6174, -73.8172, 0.85],
  [5.6169, -73.8128, 0.65],
  [5.6150, -73.8191, 0.58],
  [5.6212, -73.8148, 0.72],
  [5.6231, -73.8178, 0.68],
  [5.6142, -73.8145, 0.48],
  [5.6255, -73.8200, 0.35],
];

const HOTSPOT_POINTS: readonly HotspotMarkerSpec[] = [
  {
    lat: 5.6186,
    lng: -73.8164,
    title: 'Plaza de la Libertad',
    cases: 278,
    severity: 'critical',
  },
  {
    lat: 5.6169,
    lng: -73.8128,
    title: 'Palacio de la Cultura',
    cases: 124,
    severity: 'warning',
  },
  {
    lat: 5.6150,
    lng: -73.8191,
    title: 'Centro de Salud Norte',
    cases: 84,
    severity: 'warning',
  },
  {
    lat: 5.6169,
    lng: -73.8168,
    title: 'Sector Juan Pablo II',
    cases: 30,
    severity: 'moderate',
  },
  {
    lat: 5.6255,
    lng: -73.8200,
    title: 'Av. Circunvalar',
    cases: 9,
    severity: 'low',
  },
];

const HOSPITAL_POINTS: readonly HospitalMarkerSpec[] = [
  {
    lat: 5.6198,
    lng: -73.8139,
    title: 'Hospital Regional de Chiquinquirá',
    status: 'Alta demanda',
    detail: 'Urgencias respiratorias activas',
  },
  {
    lat: 5.6141,
    lng: -73.8198,
    title: 'Sede Sucre · Atención Primaria',
    status: 'Operativo',
    detail: '10 camas de observación disponibles',
  },
];

const HOTSPOT_STYLES: Record<
  HotspotMarkerSpec['severity'],
  { sizeClass: string; colorClass: string; px: number; pulse: boolean }
> = {
  critical: { sizeClass: 'size-3.5', colorClass: 'bg-status-critical', px: 14, pulse: true },
  warning: { sizeClass: 'size-3', colorClass: 'bg-status-warning', px: 12, pulse: false },
  moderate: { sizeClass: 'size-2.5', colorClass: 'bg-status-info', px: 10, pulse: false },
  low: { sizeClass: 'size-2.5', colorClass: 'bg-status-success', px: 10, pulse: false },
};

@Component({
  selector: 'app-heatmap',
  imports: [],
  templateUrl: './heatmap.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './heatmap.css',
})
export class Heatmap {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);
  private readonly geoApi = inject(GeoApiService);
  private readonly geoState = inject(GeoStateService);
  private readonly leafletService = inject(LeafletService);

  private readonly mapContainer = viewChild<ElementRef<HTMLElement>>('mapContainer');

  private leafletLib: LeafletLib | null = null;
  private map: LeafletNamespace.Map | null = null;
  private hotspotsGroup: LeafletNamespace.LayerGroup | null = null;
  private hospitalsGroup: LeafletNamespace.LayerGroup | null = null;
  private heatLayer: LeafletNamespace.HeatLayer | null = null;
  private resizeObserver: ResizeObserver | null = null;
  private resizeTimer: ReturnType<typeof setTimeout> | null = null;
  private heatRetryTimer: ReturnType<typeof setTimeout> | null = null;
  private destroyed = false;
  private pendingHeatRender = false;
  private latestHeatPoints: HeatmapPoint[] = [...FALLBACK_HEATMAP_POINTS];

  constructor() {
    this.destroyRef.onDestroy(() => {
      this.destroyed = true;
      if (this.resizeTimer) {
        clearTimeout(this.resizeTimer);
      }
      if (this.heatRetryTimer) {
        clearTimeout(this.heatRetryTimer);
      }
      this.resizeObserver?.disconnect();
      this.map?.remove();
      this.map = null;
    });

    afterNextRender(() => {
      if (isPlatformBrowser(this.platformId)) {
        this.iniciarMapa().catch(() => {
          this.geoState.isMapLoading.set(false);
        });
      }
    });

    // Reaccionar a visibilidad de capas
    effect(() => {
      const showCritical = this.geoState.showCritical();
      const showHospitals = this.geoState.showHospitals();
      const showDensity = this.geoState.showDensity();

      this.syncLayerGroupVisibility(this.hotspotsGroup, showCritical);
      this.syncLayerGroupVisibility(this.hospitalsGroup, showHospitals);
      if (this.map) {
        if (showDensity) {
          this.renderHeatLayer();
        } else {
          this.removeHeatLayer();
        }
      }
    });

    // Reaccionar a foco geográfico desde buscador o tarjetas de zona
    effect(() => {
      const target = this.geoState.focusTarget();
      if (!target || !this.map) {
        return;
      }
      this.map.flyTo([target.lat, target.lng], target.zoom ?? 16, {
        duration: 0.8,
      });
    });

    // Reaccionar a sincronización manual
    effect(() => {
      const nonce = this.geoState.syncNonce();
      if (nonce > 0 && this.map) {
        this.cargarHeatmap();
      }
    });
  }

  private async iniciarMapa(): Promise<void> {
    const container = this.mapContainer()?.nativeElement;
    if (!container) {
      this.geoState.isMapLoading.set(false);
      return;
    }

    const L = await this.leafletService.loadLeaflet();
    if (!L || this.destroyed) {
      this.geoState.isMapLoading.set(false);
      return;
    }

    this.leafletLib = L;

    try {
      const map = L.map(container, {
        zoom: 15,
        zoomControl: false,
        zoomDelta: 0.5,
        zoomSnap: 0.5,
        zoomAnimation: true,
        wheelPxPerZoomLevel: 140,
      }).setView(CHIQUINQUIRA_CENTER, 15);
      this.map = map;

      L.control.zoom({ position: 'topright' }).addTo(map);

      // OpenStreetMap estándar (sin API key; atribución requerida por OSM)
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>',
      }).addTo(map);

      this.attachMarkers(L, map);

      if (typeof ResizeObserver !== 'undefined') {
        this.resizeObserver = new ResizeObserver(() => {
          if (this.destroyed || !this.map) {
            return;
          }
          this.map.invalidateSize({ animate: false });
          if (this.pendingHeatRender) {
            this.renderHeatLayer();
          }
        });
        this.resizeObserver.observe(container);
      }

      this.resizeTimer = setTimeout(() => {
        if (!this.destroyed && this.map) {
          this.map.invalidateSize({ animate: false });
          if (this.pendingHeatRender) {
            this.renderHeatLayer();
          }
        }
      }, 250);

      this.cargarHeatmap();
    } catch {
      this.map = null;
      this.geoState.isMapLoading.set(false);
    }
  }

  private attachMarkers(L: LeafletLib, map: LeafletNamespace.Map): void {
    const hotspotsGroup = L.layerGroup();
    for (const point of HOTSPOT_POINTS) {
      const style = HOTSPOT_STYLES[point.severity];
      const half = style.px / 2;
      const pulseHtml = style.pulse
        ? `<span class="absolute inset-0 rounded-full ${style.colorClass} animate-ping motion-reduce:animate-none opacity-45"></span>`
        : '';

      L.marker([point.lat, point.lng], {
        icon: L.divIcon({
          className: 'bg-transparent border-0',
          html: `
            <span class="relative block ${style.sizeClass}">
              ${pulseHtml}
              <span class="relative block w-full h-full rounded-full ${style.colorClass} border-2 border-white shadow-sm"></span>
            </span>
          `,
          iconSize: [style.px, style.px],
          iconAnchor: [half, half],
        }),
      })
        .bindPopup(`<strong>${point.title}</strong><br><span>Casos activos: <b>${point.cases}</b></span>`)
        .addTo(hotspotsGroup);
    }

    const hospitalsGroup = L.layerGroup();
    for (const hospital of HOSPITAL_POINTS) {
      L.marker([hospital.lat, hospital.lng], {
        icon: L.divIcon({
          className: 'bg-transparent border-0',
          html: '<span class="block size-3.5 rounded-full bg-primary border-2 border-white shadow-sm"></span>',
          iconSize: [14, 14],
          iconAnchor: [7, 7],
        }),
      })
        .bindPopup(`<strong>${hospital.title}</strong><br><span>${hospital.status} · ${hospital.detail}</span>`)
        .addTo(hospitalsGroup);
    }

    this.hotspotsGroup = hotspotsGroup;
    this.hospitalsGroup = hospitalsGroup;

    if (this.geoState.showCritical()) {
      hotspotsGroup.addTo(map);
    }
    if (this.geoState.showHospitals()) {
      hospitalsGroup.addTo(map);
    }
  }

  private syncLayerGroupVisibility(
    group: LeafletNamespace.LayerGroup | null,
    visible: boolean,
  ): void {
    if (!group || !this.map) {
      return;
    }
    const isAttached = this.map.hasLayer(group);
    if (visible && !isAttached) {
      group.addTo(this.map);
    } else if (!visible && isAttached) {
      this.map.removeLayer(group);
    }
  }

  private cargarHeatmap(): void {
    this.geoApi
      .getHeatmapPoints()
      .pipe(
        catchError(() => of([...FALLBACK_HEATMAP_POINTS] as HeatmapPoint[])),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((puntos) => {
        if (this.destroyed) {
          return;
        }
        this.latestHeatPoints =
          puntos.length > 0 ? [...puntos] : [...FALLBACK_HEATMAP_POINTS];
        this.renderHeatLayer();
        this.geoState.isMapLoading.set(false);
      });
  }

  private removeHeatLayer(): void {
    if (this.heatLayer && this.map) {
      this.map.removeLayer(this.heatLayer);
      this.heatLayer = null;
    }
    this.pendingHeatRender = false;
  }

  private renderHeatLayer(): void {
    if (!this.leafletLib || !this.map || this.destroyed) {
      return;
    }

    this.removeHeatLayer();

    if (!this.geoState.showDensity()) {
      return;
    }

    let size = this.map.getSize();
    if (size.x <= 0 || size.y <= 0) {
      this.map.invalidateSize({ animate: false });
      size = this.map.getSize();
    }

    // Evita error de Canvas 2D getImageData(width=0/height=0) cuando el contenedor aún no tiene dimensiones reales
    if (size.x <= 0 || size.y <= 0) {
      this.pendingHeatRender = true;
      if (!this.heatRetryTimer) {
        this.heatRetryTimer = setTimeout(() => {
          this.heatRetryTimer = null;
          if (!this.destroyed && this.pendingHeatRender) {
            this.renderHeatLayer();
          }
        }, 180);
      }
      return;
    }

    try {
      const layer = this.leafletLib.heatLayer(this.latestHeatPoints, {
        radius: 20,
        blur: 14,
        maxZoom: 16,
      });
      layer.addTo(this.map);
      this.heatLayer = layer;
      this.pendingHeatRender = false;
    } catch {
      this.heatLayer = null;
      this.pendingHeatRender = false;
    }
  }
}
