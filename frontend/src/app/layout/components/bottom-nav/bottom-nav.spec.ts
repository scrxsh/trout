import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { vi } from 'vitest';
import { AuthService } from '@core/auth/services/auth.service';
import { SettingsModalService } from '@features/settings';
import { SupportModalService } from '@features/support';
import { LogoutConfirmService } from '@shared/index';
import { BottomNav } from './bottom-nav';

@Component({ template: '' })
class DummyRouteComponent {}

describe('BottomNav', () => {
  let fixture: ComponentFixture<BottomNav>;
  let router: Router;
  let logoutMock: ReturnType<typeof vi.fn>;
  let settingsModal: SettingsModalService;
  let supportModal: SupportModalService;
  let logoutConfirm: LogoutConfirmService;

  beforeEach(async () => {
    logoutMock = vi.fn();

    await TestBed.configureTestingModule({
      imports: [BottomNav],
      providers: [
        provideRouter([
          { path: 'inicio', component: DummyRouteComponent },
          { path: 'geo', component: DummyRouteComponent },
          { path: 'alertas', component: DummyRouteComponent },
          { path: 'dashboard', component: DummyRouteComponent },
          { path: 'tendencias', component: DummyRouteComponent },
          { path: 'noticias', component: DummyRouteComponent },
          { path: 'social', component: DummyRouteComponent },
        ]),
        { provide: AuthService, useValue: { logout: logoutMock } },
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    settingsModal = TestBed.inject(SettingsModalService);
    supportModal = TestBed.inject(SupportModalService);
    logoutConfirm = TestBed.inject(LogoutConfirmService);
    fixture = TestBed.createComponent(BottomNav);
    fixture.detectChanges();
    await fixture.whenStable();
  });

  afterEach(() => {
    settingsModal.close();
    supportModal.close();
    logoutConfirm.close();
  });

  const getMoreButton = (): HTMLButtonElement =>
    fixture.nativeElement.querySelector('nav[aria-label="Navegación principal móvil"] button');

  const getDialog = (): HTMLElement | null =>
    fixture.nativeElement.querySelector('[role="dialog"]');

  it('renders 4 primary mobile destinations plus the Más toggle button', () => {
    const links: HTMLElement[] = Array.from(
      fixture.nativeElement.querySelectorAll('nav[aria-label="Navegación principal móvil"] a'),
    );
    const labels = links.map((link) => link.textContent ?? '');

    expect(links).toHaveLength(4);
    expect(labels.some((t) => t.includes('Inicio'))).toBe(true);
    expect(labels.some((t) => t.includes('Mapa'))).toBe(true);
    expect(labels.some((t) => t.includes('Alertas'))).toBe(true);
    expect(labels.some((t) => t.includes('Panel'))).toBe(true);
    expect(getMoreButton().textContent).toContain('Más');
    expect(getDialog()).toBeNull();
  });

  it('toggles the Más bottom sheet and closes via close button, backdrop, or Escape key', () => {
    getMoreButton().click();
    fixture.detectChanges();

    const dialog = getDialog();
    expect(dialog).not.toBeNull();
    expect(dialog?.textContent).toContain('Tendencias');
    expect(dialog?.textContent).toContain('Feed');
    expect(dialog?.textContent).toContain('Social');
    expect(getMoreButton().getAttribute('aria-expanded')).toBe('true');

    const closeBtn: HTMLButtonElement = fixture.nativeElement.querySelector(
      'button[aria-label="Cerrar menú"]',
    );
    closeBtn.click();
    fixture.detectChanges();
    expect(getDialog()).toBeNull();

    // Open again and close with backdrop
    getMoreButton().click();
    fixture.detectChanges();
    expect(getDialog()).not.toBeNull();

    const backdrop: HTMLElement = fixture.nativeElement.querySelector('.bottom-sheet-backdrop');
    backdrop.click();
    fixture.detectChanges();
    expect(getDialog()).toBeNull();

    // Open again and close with Escape
    getMoreButton().click();
    fixture.detectChanges();
    expect(getDialog()).not.toBeNull();

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    fixture.detectChanges();
    expect(getDialog()).toBeNull();
  });

  it('marks Más active when navigating to a secondary route and closes the open sheet', async () => {
    getMoreButton().click();
    fixture.detectChanges();
    expect(getDialog()).not.toBeNull();

    await router.navigateByUrl('/tendencias');
    fixture.detectChanges();
    await fixture.whenStable();

    expect(getDialog()).toBeNull();
    expect(getMoreButton().classList.contains('is-active')).toBe(true);
  });

  it('closes the bottom sheet and opens the settings modal when clicking Ajustes', () => {
    getMoreButton().click();
    fixture.detectChanges();

    const buttons: HTMLButtonElement[] = Array.from(
      fixture.nativeElement.querySelectorAll('[role="dialog"] button'),
    );
    const settingsBtn = buttons.find((btn) => btn.textContent?.includes('Ajustes'));
    expect(settingsBtn).toBeTruthy();

    settingsBtn?.click();
    fixture.detectChanges();

    expect(settingsModal.isOpen()).toBe(true);
    expect(getDialog()).toBeNull();
  });

  it('closes the bottom sheet and opens the support modal when clicking Soporte', () => {
    getMoreButton().click();
    fixture.detectChanges();

    const buttons: HTMLButtonElement[] = Array.from(
      fixture.nativeElement.querySelectorAll('[role="dialog"] button'),
    );
    const supportBtn = buttons.find((btn) => btn.textContent?.includes('Soporte'));
    expect(supportBtn).toBeTruthy();

    supportBtn?.click();
    fixture.detectChanges();

    expect(supportModal.isOpen()).toBe(true);
    expect(getDialog()).toBeNull();
  });

  it('closes the bottom sheet and opens LogoutConfirmService when clicking Salir without immediate logout', () => {
    getMoreButton().click();
    fixture.detectChanges();

    const buttons: HTMLButtonElement[] = Array.from(
      fixture.nativeElement.querySelectorAll('[role="dialog"] button'),
    );
    const logoutBtn = buttons.find((btn) => btn.textContent?.includes('Salir'));
    expect(logoutBtn).toBeTruthy();

    logoutBtn?.click();
    fixture.detectChanges();

    expect(logoutConfirm.isOpen()).toBe(true);
    expect(logoutMock).not.toHaveBeenCalled();
    expect(getDialog()).toBeNull();
  });
});
