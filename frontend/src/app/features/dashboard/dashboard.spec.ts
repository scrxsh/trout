import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { Dashboard } from './dashboard';
import { DashboardStateService } from './data-access/dashboard-state.service';
import { Graphs } from './ui/graphs/graphs';
import { MGraphs } from './ui/m-graphs/m-graphs';
import { Perspectives } from './ui/perspectives/perspectives';
import { Reports } from './ui/reports/reports';

@Component({ selector: 'app-graphs', template: '<div data-testid="mock-graphs"></div>' })
class MockGraphs {}

@Component({ selector: 'app-m-graphs', template: '<div data-testid="mock-m-graphs"></div>' })
class MockMGraphs {}

@Component({ selector: 'app-perspectives', template: '<div data-testid="mock-perspectives"></div>' })
class MockPerspectives {}

@Component({ selector: 'app-reports', template: '<div data-testid="mock-reports"></div>' })
class MockReports {}

describe('Dashboard', () => {
  let component: Dashboard;
  let fixture: ComponentFixture<Dashboard>;
  let state: DashboardStateService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Dashboard],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    })
      .overrideComponent(Dashboard, {
        remove: { imports: [Graphs, MGraphs, Perspectives, Reports] },
        add: { imports: [MockGraphs, MockMGraphs, MockPerspectives, MockReports] },
      })
      .compileComponents();

    state = TestBed.inject(DashboardStateService);
    state.resetAll();

    fixture = TestBed.createComponent(Dashboard);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  afterEach(() => {
    state.resetAll();
  });

  it('switches views between Analytics, Perspectivas, and Reportes', () => {
    expect(component).toBeTruthy();
    const el: HTMLElement = fixture.nativeElement;

    expect(el.querySelector('[data-testid="mock-graphs"]')).not.toBeNull();
    expect(el.querySelector('[data-testid="mock-perspectives"]')).toBeNull();

    const tabs = Array.from(el.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
    tabs.find((t) => t.textContent?.includes('Perspectivas'))?.click();
    fixture.detectChanges();
    expect(el.querySelector('[data-testid="mock-perspectives"]')).not.toBeNull();
    expect(el.querySelector('[data-testid="mock-graphs"]')).toBeNull();

    tabs.find((t) => t.textContent?.includes('Reportes'))?.click();
    fixture.detectChanges();
    expect(el.querySelector('[data-testid="mock-reports"]')).not.toBeNull();
  });
});
