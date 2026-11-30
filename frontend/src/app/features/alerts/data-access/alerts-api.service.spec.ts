import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { API_BASE_URL } from '@core/config/api.tokens';

import { AlertsApiService } from './alerts-api.service';

describe('AlertsApiService', () => {
  let service: AlertsApiService;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: API_BASE_URL, useValue: 'http://api.trout.test/api/v1/' },
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(AlertsApiService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('requests alerts from API_BASE_URL/alertas/all', () => {
    service.getAlertas().subscribe();

    const req = httpTesting.expectOne('http://api.trout.test/api/v1/alertas/all');
    expect(req.request.method).toBe('GET');
    req.flush([]);
  });
});
