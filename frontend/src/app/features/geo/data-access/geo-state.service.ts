import { Injectable, computed, signal } from '@angular/core';

export interface GeoFocusTarget {
  lng: number;
  lat: number;
  zoom?: number;
  label?: string;
}

@Injectable({
  providedIn: 'root',
})
export class GeoStateService {
  readonly mostrarFiltros = signal(false);
  readonly selectedDisease = signal('Todas las enfermedades');
  readonly selectedPeriod = signal('Últimos 7 días');
  readonly searchQuery = signal('');

  readonly showCritical = signal(true);
  readonly showHospitals = signal(true);
  readonly showDensity = signal(true);

  readonly isMapLoading = signal(true);
  readonly syncNonce = signal(0);
  readonly focusTarget = signal<GeoFocusTarget | null>(null);

  readonly activeFiltersCount = computed(() => {
    let count = 0;
    if (this.selectedDisease() !== 'Todas las enfermedades') count++;
    if (this.selectedPeriod() !== 'Últimos 7 días') count++;
    return count;
  });

  clearFilters(): void {
    this.selectedDisease.set('Todas las enfermedades');
    this.selectedPeriod.set('Últimos 7 días');
  }

  triggerSync(): void {
    this.isMapLoading.set(true);
    this.syncNonce.update((n) => n + 1);
  }

  focusOn(target: GeoFocusTarget): void {
    this.focusTarget.set({ ...target });
  }
}
