import { isPlatformBrowser } from '@angular/common';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  PLATFORM_ID,
  ViewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import type * as LeafletNamespace from 'leaflet';
import { GeoApiService } from '../../data-access/geo-api.service';
import { type LeafletLib, LeafletService } from '../../data-access/leaflet.service';

@Component({
  selector: 'app-heatmap',
  imports: [],
  templateUrl: './heatmap.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './heatmap.css',
})
export class Heatmap {
  private platformId = inject(PLATFORM_ID);
  private destroyRef = inject(DestroyRef);
  private geoApi = inject(GeoApiService);
  private leafletService = inject(LeafletService);

  private map?: LeafletNamespace.Map;
  private resizeTimer: ReturnType<typeof setTimeout> | null = null;
  private destroyed = false;

  @ViewChild('mapContainer', { static: false })
  mapContainer!: ElementRef<HTMLElement>;

  constructor() {
    this.destroyRef.onDestroy(() => {
      this.destroyed = true;
      if (this.resizeTimer) {
        clearTimeout(this.resizeTimer);
      }
      this.map?.remove();
    });

    afterNextRender(() => {
      if (isPlatformBrowser(this.platformId)) {
        this.iniciarMapa().catch((err) => console.error('Mapa: fallo al iniciar', err));
      }
    });
  }

  private async iniciarMapa(): Promise<void> {
    const puntosCont = [
      {
        lat: 5.6186,
        lng: -73.8164,
        titulo: 'Plaza de la libertad',
        casos: 2789,
        color: 'bg-red-600',
        int: 'w-12 h-12',
      },
      {
        lat: 5.6169,
        lng: -73.8128,
        titulo: 'Palacio de la cultura',
        casos: 1254,
        color: 'bg-green-600',
        int: 'w-9 h-9',
      },
      {
        lat: 5.6150,
        lng: -73.8191,
        titulo: 'Centro de Salud Norte',
        casos: 846,
        color: 'bg-yellow-600',
        int: 'w-5 h-5',
      },
      {
        lat: 5.6169,
        lng: -73.8168,
        titulo: 'Juan Pablo II',
        casos: 30,
        color: 'bg-indigo-600',
        int: 'w-4 h-4',
      },
      {
        lat: 5.6255,
        lng: -73.8200,
        titulo: 'Av. circunvalar',
        casos: 9,
        color: 'bg-olive-600',
        int: 'w-3 h-3',
      },
    ];

    const L = await this.leafletService.loadLeaflet();
    if (!L || this.destroyed || !this.mapContainer?.nativeElement) {
      return;
    }

    const map = L.map(this.mapContainer.nativeElement, {
      zoom: 16,
      zoomControl: false,
      zoomDelta: 0.5,
      zoomSnap: 0.5,
      zoomAnimation: true,
      wheelPxPerZoomLevel: 140,
    }).setView([5.6186, -73.8164], 16);
    this.map = map;

    L.control
      .zoom({
        position: 'topright',
      })
      .addTo(map);

    //Proveedor de mapa, dar atribuciones necesaria de acuerdo con DMCA de OSM
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 25,
      attribution: '&copy; <a href="http://www.openstreetmap.org/copyright">OSM</a>',
    }).addTo(map);

    puntosCont.forEach((punto) => {
      L.marker([punto.lat, punto.lng], {
        icon: L.divIcon({
          className: '',
          html: `
            <div class="relative ${punto.int}">
              <div class="absolute inset-0 ${punto.color} rounded-full border-2 border-white shadow"></div>
              <div class="absolute inset-0 bg-gray-900 rounded-full animate-ping opacity-50"></div>
            </div>
          `,
          iconSize: [18, 18],
          iconAnchor: [3, 3],
        }),
      })
        .addTo(map)
        .bindPopup(`<b>${punto.titulo}</b><br>Contagios: ${punto.casos}`);
    });

    this.resizeTimer = setTimeout(() => {
      if (!this.destroyed && this.map) {
        this.map.invalidateSize({ animate: true });
      }
    }, 300);

    this.cargarHeatmap(L);
  }

  private cargarHeatmap(L: LeafletLib): void {
    this.geoApi
      .getHeatmapPoints()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (puntos) => {
          if (this.destroyed || !this.map) return;
          const heatLayer = L.heatLayer(puntos, {
            radius: 25,
            blur: 15,
            maxZoom: 16,
          });
          heatLayer.addTo(this.map);
        },
        error: (err) => console.error('Heatmap: error al cargar puntos', err),
      });
  }
}
