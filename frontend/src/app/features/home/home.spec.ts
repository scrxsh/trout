import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { Home } from './home';
import { ContentRow } from './ui/content-row/content-row';
import { KeyInsights } from './ui/key-insights/key-insights';

@Component({ selector: 'app-key-insights', template: '' })
class MockKeyInsights {}

@Component({ selector: 'app-content-row', template: '' })
class MockContentRow {}

describe('Home', () => {
  let component: Home;
  let fixture: ComponentFixture<Home>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Home],
      providers: [provideRouter([])],
    })
      .overrideComponent(Home, {
        remove: { imports: [KeyInsights, ContentRow] },
        add: { imports: [MockKeyInsights, MockContentRow] },
      })
      .compileComponents();

    fixture = TestBed.createComponent(Home);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
