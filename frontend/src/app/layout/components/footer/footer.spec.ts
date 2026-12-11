import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SupportModalService } from '@features/support';
import { Footer } from './footer';

describe('Footer', () => {
  let component: Footer;
  let fixture: ComponentFixture<Footer>;
  let supportModal: SupportModalService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Footer],
    }).compileComponents();

    supportModal = TestBed.inject(SupportModalService);
    fixture = TestBed.createComponent(Footer);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  afterEach(() => {
    supportModal.close();
  });

  it('opens Support modal at FAQ and Contact tabs from footer buttons', () => {
    expect(component).toBeTruthy();
    const buttons = Array.from(fixture.nativeElement.querySelectorAll('button')) as HTMLButtonElement[];

    buttons.find((b) => b.textContent?.trim() === 'FAQ')?.click();
    expect(supportModal.isOpen()).toBe(true);
    expect(supportModal.activeSection()).toBe('faq');

    supportModal.close();
    buttons.find((b) => b.textContent?.trim() === 'Contacto')?.click();
    expect(supportModal.isOpen()).toBe(true);
    expect(supportModal.activeSection()).toBe('contact');
  });
});
