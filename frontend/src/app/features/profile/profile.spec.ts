import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { AuthenticatedUser } from '@core/auth/models/auth.model';
import { AuthService } from '@core/auth/services/auth.service';
import { LogoutConfirmService } from '@shared/index';
import { ProfileModalService } from './data-access/profile-modal.service';
import { Profile } from './profile';

describe('Profile', () => {
  let component: Profile;
  let fixture: ComponentFixture<Profile>;
  let profileModal: ProfileModalService;
  let logoutConfirm: LogoutConfirmService;
  let currentUserSignal: ReturnType<typeof signal<AuthenticatedUser | null>>;
  let logoutMock: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    logoutMock = vi.fn();
    currentUserSignal = signal<AuthenticatedUser | null>({
      id: '7',
      name: 'Carolina Martínez',
      email: 'c.martinez@trout.org',
      role: 'DOCTOR',
      expiresAt: '10 dic 2026',
      initials: 'CM',
    });

    await TestBed.configureTestingModule({
      imports: [Profile],
      providers: [
        provideRouter([]),
        {
          provide: AuthService,
          useValue: {
            isAuthenticated: signal(true),
            currentUser: currentUserSignal,
            updateDisplayName: (nextName: string) => {
              const prev = currentUserSignal();
              if (prev) {
                currentUserSignal.set({ ...prev, name: nextName });
              }
            },
            logout: logoutMock,
          },
        },
      ],
    }).compileComponents();

    profileModal = TestBed.inject(ProfileModalService);
    logoutConfirm = TestBed.inject(LogoutConfirmService);
    profileModal.open('account');

    fixture = TestBed.createComponent(Profile);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  afterEach(() => {
    profileModal.close();
    logoutConfirm.close();
  });

  it('renders 3 icon-only Material 3 tabs without visible text labels inside tabs', () => {
    expect(component).toBeTruthy();
    const el: HTMLElement = fixture.nativeElement;

    const tabs = Array.from(el.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
    expect(tabs.map((t) => t.getAttribute('aria-label'))).toEqual([
      'Mi cuenta',
      'Sesión y rol',
      'Accesos rápidos',
    ]);
    for (const tab of tabs) {
      const label = tab.getAttribute('aria-label') ?? '';
      expect(tab.querySelectorAll('span').length).toBe(1);
      expect(tab.textContent).not.toContain(label);
    }
  });

  it('displays user name, email, role, updates display name, and switches to session tab', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('Carolina Martínez');
    expect(el.textContent).toContain('c.martinez@trout.org');
    expect(el.textContent).toContain('Profesional de salud');

    const nameInput = el.querySelector<HTMLInputElement>('#profile-display-name')!;
    nameInput.value = 'Dra. Carolina';
    nameInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    el.querySelector('form')!.dispatchEvent(new Event('submit'));
    fixture.detectChanges();

    expect(currentUserSignal()?.name).toBe('Dra. Carolina');
    expect(el.querySelector('footer')?.textContent).toContain('Perfil actualizado.');

    const sessionTab = el.querySelector<HTMLButtonElement>('button[role="tab"][aria-label="Sesión y rol"]')!;
    sessionTab.click();
    fixture.detectChanges();
    expect(el.textContent).toContain('Sesión activa');
    expect(el.textContent).toContain('10 dic 2026');
  });

  it('closes via close button, backdrop click, and Escape key and opens LogoutConfirmService on logout', () => {
    const el: HTMLElement = fixture.nativeElement;
    const dialog = el.querySelector('dialog') as HTMLDialogElement;
    const header = el.querySelector('header') as HTMLElement;

    header.click();
    expect(profileModal.isOpen()).toBe(true);

    (el.querySelector('button[aria-label="Cerrar perfil"]') as HTMLButtonElement).click();
    expect(profileModal.isOpen()).toBe(false);

    profileModal.open();
    dialog.click();
    expect(profileModal.isOpen()).toBe(false);

    profileModal.open();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(profileModal.isOpen()).toBe(false);

    profileModal.open();
    const logoutBtn = Array.from(el.querySelectorAll<HTMLButtonElement>('button')).find((b) =>
      b.textContent?.includes('Cerrar sesión'),
    );
    logoutBtn?.click();
    expect(profileModal.isOpen()).toBe(false);
    expect(logoutConfirm.isOpen()).toBe(true);
    expect(logoutMock).not.toHaveBeenCalled();
  });
});
