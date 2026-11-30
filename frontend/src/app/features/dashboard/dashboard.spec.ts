import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Dashboard } from './dashboard';
import { Graphs } from './ui/graphs/graphs';
import { MGraphs } from './ui/m-graphs/m-graphs';

@Component({ selector: 'app-graphs', template: '' })
class MockGraphs {}

@Component({ selector: 'app-m-graphs', template: '' })
class MockMGraphs {}

describe('Dashboard', () => {
  let component: Dashboard;
  let fixture: ComponentFixture<Dashboard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Dashboard],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    })
      .overrideComponent(Dashboard, {
        remove: { imports: [Graphs, MGraphs] },
        add: { imports: [MockGraphs, MockMGraphs] },
      })
      .compileComponents();

    fixture = TestBed.createComponent(Dashboard);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
