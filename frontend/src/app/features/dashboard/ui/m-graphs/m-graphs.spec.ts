import { Directive, Input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BaseChartDirective } from 'ng2-charts';

import { MGraphs } from './m-graphs';

@Directive({ selector: 'canvas[baseChart]' })
class MockBaseChartDirective {
  @Input() data: any;
  @Input() options: any;
  @Input() plugins: any;
  @Input() type: any;
}

describe('MGraphs', () => {
  let component: MGraphs;
  let fixture: ComponentFixture<MGraphs>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MGraphs],
    })
      .overrideComponent(MGraphs, {
        remove: { imports: [BaseChartDirective] },
        add: { imports: [MockBaseChartDirective] },
      })
      .compileComponents();

    fixture = TestBed.createComponent(MGraphs);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
