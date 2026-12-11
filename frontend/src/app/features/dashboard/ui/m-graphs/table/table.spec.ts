import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DashboardStateService } from '../../../data-access/dashboard-state.service';
import { Table } from './table';

describe('Table', () => {
  let component: Table;
  let fixture: ComponentFixture<Table>;
  let state: DashboardStateService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Table],
    }).compileComponents();

    state = TestBed.inject(DashboardStateService);
    state.resetAll();

    fixture = TestBed.createComponent(Table);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  afterEach(() => {
    state.resetAll();
  });

  it('switches to Perspectivas tab when clicking Ver plan de mitigación', () => {
    expect(component).toBeTruthy();
    const btn = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    expect(btn.textContent).toContain('Ver plan de mitigación');

    btn.click();
    expect(state.activeTab()).toBe('perspectivas');
  });
});
