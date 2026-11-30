import { Directive, Input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { BaseChartDirective } from 'ng2-charts';

import { KeyInsights } from './key-insights';

@Directive({ selector: 'canvas[baseChart]' })
class MockBaseChartDirective {
  @Input() data: any;
  @Input() options: any;
  @Input() type: any;
}

describe('KeyInsights', () => {
  let component: KeyInsights;
  let fixture: ComponentFixture<KeyInsights>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [KeyInsights],
      providers: [provideRouter([])],
    })
      .overrideComponent(KeyInsights, {
        remove: { imports: [BaseChartDirective] },
        add: { imports: [MockBaseChartDirective] },
      })
      .compileComponents();

    fixture = TestBed.createComponent(KeyInsights);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
