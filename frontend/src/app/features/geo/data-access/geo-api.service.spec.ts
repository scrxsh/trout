import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { API_BASE_URL } from '@core/config/api.tokens';
import { GeoApiService, HeatmapPoint } from './geo-api.service';

describe('GeoApiService', () => {
  let service: GeoApiService;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: API_BASE_URL, useValue: 'http://api.trout.test/api/v1/' },
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(GeoApiService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('fetches heatmap points using API_BASE_URL', () => {
    const mockPoints: HeatmapPoint[] = [[5.617, -73.817, 0.85]];
    let result: HeatmapPoint[] | undefined;

    service.getHeatmapPoints().subscribe((points) => {
      result = points;
    });

    const req = httpTesting.expectOne('http://api.trout.test/api/v1/geolocation/heatmap');
    expect(req.request.method).toBe('GET');
    req.flush(mockPoints);

    expect(result).toEqual(mockPoints);
  });
});
