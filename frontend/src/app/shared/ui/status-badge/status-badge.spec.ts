import { ComponentFixture, TestBed } from '@angular/core/testing';
import { StatusBadge } from './status-badge';

describe('StatusBadge', () => {
  let fixture: ComponentFixture<StatusBadge>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StatusBadge],
    }).compileComponents();

    fixture = TestBed.createComponent(StatusBadge);
    fixture.componentRef.setInput('label', 'Activa');
    fixture.componentRef.setInput('variantClass', 'bg-red-100 text-red-700');
    await fixture.whenStable();
  });

  it('renders label and variant classes', () => {
    const span = fixture.nativeElement.querySelector('span');
    expect(span.textContent.trim()).toBe('Activa');
    expect(span.className).toContain('bg-red-100');
  });
});
