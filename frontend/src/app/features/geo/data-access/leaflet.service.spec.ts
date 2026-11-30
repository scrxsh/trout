import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { LeafletService } from './leaflet.service';

describe('LeafletService', () => {
  it('should be created', () => {
    TestBed.configureTestingModule({});
    const service = TestBed.inject(LeafletService);
    expect(service).toBeTruthy();
  });

  it('returns null safely without touching window when running on SSR server platform', async () => {
    TestBed.configureTestingModule({
      providers: [{ provide: PLATFORM_ID, useValue: 'server' }],
    });
    const service = TestBed.inject(LeafletService);
    await expect(service.loadLeaflet()).resolves.toBeNull();
  });
});
