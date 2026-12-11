import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AlertModal } from './alert-modal';

describe('AlertModal', () => {
  let component: AlertModal;
  let fixture: ComponentFixture<AlertModal>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AlertModal],
    }).compileComponents();

    fixture = TestBed.createComponent(AlertModal);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create native dialog with sober border and update colors by alert type', () => {
    expect(component).toBeTruthy();
    const el: HTMLElement = fixture.nativeElement;
    const dialog = el.querySelector('dialog');
    expect(dialog).not.toBeNull();
    expect(dialog?.classList.contains('m3-modal-dialog')).toBe(true);

    expect(component.activeTypeStyle().modalAccentBar).toBe('bg-status-info');

    const criticaBtn = Array.from(el.querySelectorAll<HTMLButtonElement>('button')).find((b) =>
      b.textContent?.includes('Critica'),
    );
    criticaBtn?.click();
    fixture.detectChanges();

    expect(component.form().tipo).toBe('Critica');
    expect(component.activeTypeStyle().modalAccentBar).toBe('bg-status-critical');
    expect(el.textContent).toContain('Clasificación: Critica');

    const advertenciaBtn = Array.from(el.querySelectorAll<HTMLButtonElement>('button')).find((b) =>
      b.textContent?.includes('Advertencia'),
    );
    advertenciaBtn?.click();
    fixture.detectChanges();

    expect(component.form().tipo).toBe('Advertencia');
    expect(component.activeTypeStyle().modalAccentBar).toBe('bg-status-warning');
  });
});
