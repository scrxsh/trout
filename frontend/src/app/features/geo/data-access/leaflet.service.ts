import { isPlatformBrowser } from '@angular/common';
import { inject, Injectable, PLATFORM_ID } from '@angular/core';
import type * as LeafletNamespace from 'leaflet';
import type {} from 'leaflet.heat';

export type LeafletLib = typeof LeafletNamespace;

@Injectable({
  providedIn: 'root',
})
export class LeafletService {
  private readonly platformId = inject(PLATFORM_ID);
  private leafletPromise: Promise<LeafletLib | null> | null = null;

  async loadLeaflet(): Promise<LeafletLib | null> {
    if (!isPlatformBrowser(this.platformId)) {
      return null;
    }

    if (!this.leafletPromise) {
      this.leafletPromise = (async () => {
        const mod = (await import('leaflet')) as LeafletLib & { default?: LeafletLib };
        const L = mod.default ?? mod;
        (window as Window & { L?: LeafletLib }).L = L;
        await import('leaflet.heat');
        return L;
      })().catch((err) => {
        this.leafletPromise = null;
        throw err;
      });
    }

    return this.leafletPromise;
  }
}
