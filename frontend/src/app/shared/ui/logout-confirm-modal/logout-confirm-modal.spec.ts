import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { AuthService } from '@core/auth/services/auth.service';
import { LogoutConfirmModal } from './logout-confirm-modal';
import { LogoutConfirmService } from './logout-confirm.service';

describe('LogoutConfirmModal', () => {
  let fixture: ComponentFixture<LogoutConfirmModal>;
  let service: LogoutConfirmService;
  let logoutMock: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    logoutMock = vi.fn();

    await TestBed.configureTestingModule({
      imports: [LogoutConfirmModal],
      providers: [
        {
          provide: AuthService,
          useValue: {
            currentUser: signal({
              id: '1',
              name: 'Carolina Martínez',
              email: 'c.martinez@trout.org',
              role: 'DOCTOR',
              expiresAt: null,
              initials: 'CM',
            }),
            logout: logoutMock,
          },
        },
      ],
    }).compileComponents();

    service = TestBed.inject(LogoutConfirmService);
    service.open();
    fixture = TestBed.createComponent(LogoutConfirmModal);
    fixture.detectChanges();
    await fixture.whenStable();
  });

  afterEach(() => {
    service.close();
  });

  it('shows active user email and keeps session open when cancelled', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('¿Cerrar sesión en Trout?');
    expect(el.textContent).toContain('c.martinez@trout.org');

    const cancelBtn = Array.from(el.querySelectorAll<HTMLButtonElement>('button')).find(
      (b) => b.textContent?.trim() === 'Cancelar',
    );
    cancelBtn?.click();

    expect(service.isOpen()).toBe(false);
    expect(logoutMock).not.toHaveBeenCalled();
  });

  it('calls AuthService.logout when confirmed', () => {
    const el: HTMLElement = fixture.nativeElement;
    const confirmBtn = Array.from(el.querySelectorAll<HTMLButtonElement>('button')).find((b) =>
      b.textContent?.includes('Cerrar sesión'),
    );
    confirmBtn?.click();

    expect(service.isOpen()).toBe(false);
    expect(logoutMock).toHaveBeenCalledTimes(1);
  });
});
