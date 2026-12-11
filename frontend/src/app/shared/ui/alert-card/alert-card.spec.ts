import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AlertCard } from './alert-card';

describe('AlertCard', () => {
  let fixture: ComponentFixture<AlertCard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AlertCard],
    }).compileComponents();

    fixture = TestBed.createComponent(AlertCard);
    fixture.componentRef.setInput('titulo', 'Brote respiratorio');
    fixture.componentRef.setInput('descripcion', 'Incremento en zona centro');
    fixture.componentRef.setInput('tipo', 'Critica');
    await fixture.whenStable();
  });

  it('renders alert title, description and severity style', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(el.classList.contains('block')).toBe(true);
    expect(el.textContent).toContain('Brote respiratorio');
    expect(el.textContent).toContain('Critica');
    expect(el.querySelector('article')?.className).toContain('border-l-status-critical');
  });
});
