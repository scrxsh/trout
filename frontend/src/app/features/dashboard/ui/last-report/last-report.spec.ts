import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { LastReport } from './last-report';

describe('LastReport', () => {
  let component: LastReport;
  let fixture: ComponentFixture<LastReport>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LastReport],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(LastReport);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('renders /alertas link and dismisses banner when clicking close button', () => {
    expect(component).toBeTruthy();
    const el: HTMLElement = fixture.nativeElement;

    const actionLink = el.querySelector<HTMLAnchorElement>('a');
    expect(actionLink?.getAttribute('href')).toBe('/alertas');

    const closeBtn = el.querySelector<HTMLButtonElement>('button[aria-label="Cerrar alerta"]');
    closeBtn?.click();
    fixture.detectChanges();

    expect(component.dismissed()).toBe(true);
    expect(el.querySelector('a')).toBeNull();
  });
});
