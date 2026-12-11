import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { SettingsModalService } from '@features/settings';
import { SupportModalService } from '@features/support';
import { LogoutConfirmService } from '@shared/index';
import { Sidebar } from './sidebar';

@Component({ template: '' })
class DummyRouteComponent {}

describe('Sidebar', () => {
  let component: Sidebar;
  let fixture: ComponentFixture<Sidebar>;
  let router: Router;
  let supportModal: SupportModalService;
  let settingsModal: SettingsModalService;
  let logoutConfirm: LogoutConfirmService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Sidebar],
      providers: [
        provideRouter([
          { path: 'inicio', component: DummyRouteComponent },
          { path: 'dashboard', component: DummyRouteComponent },
          { path: 'geo', component: DummyRouteComponent },
          { path: 'tendencias', component: DummyRouteComponent },
          { path: 'alertas', component: DummyRouteComponent },
          { path: 'noticias', component: DummyRouteComponent },
          { path: 'social', component: DummyRouteComponent },
        ]),
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    supportModal = TestBed.inject(SupportModalService);
    settingsModal = TestBed.inject(SettingsModalService);
    logoutConfirm = TestBed.inject(LogoutConfirmService);
    fixture = TestBed.createComponent(Sidebar);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  afterEach(() => {
    supportModal.close();
    settingsModal.close();
    logoutConfirm.close();
  });

  it('opens Support, Settings, and Logout confirmation modals from sidebar footer actions', () => {
    expect(component).toBeTruthy();
    const buttons = Array.from(fixture.nativeElement.querySelectorAll('button')) as HTMLButtonElement[];

    buttons.find((b) => b.textContent?.includes('Soporte'))?.click();
    expect(supportModal.isOpen()).toBe(true);
    expect(settingsModal.isOpen()).toBe(false);

    buttons.find((b) => b.textContent?.includes('Configuración'))?.click();
    expect(settingsModal.isOpen()).toBe(true);
    expect(supportModal.isOpen()).toBe(false);

    buttons.find((b) => b.textContent?.includes('Cerrar sesión'))?.click();
    expect(logoutConfirm.isOpen()).toBe(true);
    expect(settingsModal.isOpen()).toBe(false);
  });

  it('updates sliding active pill index when navigating between tabs', async () => {
    await router.navigateByUrl('/inicio');
    fixture.detectChanges();
    let pill = fixture.nativeElement.querySelector('.sidebar-active-pill') as HTMLElement | null;
    expect(pill).not.toBeNull();
    expect(pill?.style.getPropertyValue('--active-index')).toBe('0');
    expect(fixture.nativeElement.querySelector('.sidebar-active-bar')).toBeNull();
    const inicioLink = fixture.nativeElement.querySelector('a[href="/inicio"]') as HTMLAnchorElement | null;
    expect(inicioLink?.classList.contains('is-active')).toBe(true);
    expect(inicioLink?.getAttribute('aria-current')).toBe('page');

    await router.navigateByUrl('/alertas');
    fixture.detectChanges();
    pill = fixture.nativeElement.querySelector('.sidebar-active-pill') as HTMLElement | null;
    expect(pill?.style.getPropertyValue('--active-index')).toBe('4');
    const alertasLink = fixture.nativeElement.querySelector('a[href="/alertas"]') as HTMLAnchorElement | null;
    expect(alertasLink?.classList.contains('is-active')).toBe(true);
    expect(alertasLink?.getAttribute('aria-current')).toBe('page');

    await router.navigateByUrl('/tendencias');
    fixture.detectChanges();
    pill = fixture.nativeElement.querySelector('.sidebar-active-pill') as HTMLElement | null;
    expect(pill?.style.getPropertyValue('--active-index')).toBe('3');
    const tendenciasLink = fixture.nativeElement.querySelector('a[href="/tendencias"]') as HTMLAnchorElement | null;
    expect(tendenciasLink?.classList.contains('is-active')).toBe(true);
    expect(tendenciasLink?.getAttribute('aria-current')).toBe('page');
  });
});
