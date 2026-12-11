import { isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { AlertsApiService } from '@features/alerts';
import { catchError, of, take } from 'rxjs';
import {
  DEFAULT_NOTIFICATION_PREFERENCES,
  DEFAULT_SYSTEM_NOTIFICATIONS,
  NotificationItem,
  NotificationPreferences,
  NotificationSectionId,
} from './notification.model';

const PREFS_STORAGE_KEY = 'trout-notifications-prefs';
const READ_STORAGE_KEY = 'trout-notifications-read-ids';
const DISMISSED_STORAGE_KEY = 'trout-notifications-dismissed-ids';

@Injectable({
  providedIn: 'root',
})
export class NotificationsService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly alertsApi = inject(AlertsApiService, { optional: true });

  readonly isOpen = signal(false);
  readonly activeSection = signal<NotificationSectionId>('inbox');
  readonly preferences = signal<NotificationPreferences>(this.loadPreferences());
  readonly readIds = signal<readonly string[]>(this.loadIdList(READ_STORAGE_KEY));
  readonly dismissedIds = signal<readonly string[]>(this.loadIdList(DISMISSED_STORAGE_KEY));

  private readonly liveAlertItems = signal<readonly Omit<NotificationItem, 'read'>[]>([]);
  private readonly customItems = signal<readonly Omit<NotificationItem, 'read'>[]>([]);
  private alertsLoaded = false;

  readonly items = computed<readonly NotificationItem[]>(() => {
    const readSet = new Set(this.readIds());
    const dismissedSet = new Set(this.dismissedIds());
    const combined = [
      ...this.customItems(),
      ...this.liveAlertItems(),
      ...DEFAULT_SYSTEM_NOTIFICATIONS,
    ];

    const seenIds = new Set<string>();
    const result: NotificationItem[] = [];
    for (const raw of combined) {
      if (seenIds.has(raw.id) || dismissedSet.has(raw.id)) {
        continue;
      }
      seenIds.add(raw.id);
      result.push({
        ...raw,
        read: readSet.has(raw.id),
      });
    }
    return result;
  });

  readonly unreadCount = computed(() => this.items().filter((item) => !item.read).length);

  readonly urgentItems = computed(() =>
    this.items().filter(
      (item) => item.severity === 'Critica' || item.severity === 'Advertencia',
    ),
  );

  open(section?: NotificationSectionId): void {
    if (section) {
      this.activeSection.set(section);
    }
    this.isOpen.set(true);
    this.loadAlertsIfNeeded();
  }

  close(): void {
    this.isOpen.set(false);
  }

  toggle(): void {
    if (this.isOpen()) {
      this.close();
      return;
    }
    this.open();
  }

  selectSection(section: NotificationSectionId): void {
    this.activeSection.set(section);
  }

  markAsRead(id: string): void {
    if (this.readIds().includes(id)) {
      return;
    }
    const next = [...this.readIds(), id];
    this.readIds.set(next);
    this.saveIdList(READ_STORAGE_KEY, next);
  }

  toggleRead(id: string): void {
    const current = this.readIds();
    const next = current.includes(id) ? current.filter((item) => item !== id) : [...current, id];
    this.readIds.set(next);
    this.saveIdList(READ_STORAGE_KEY, next);
  }

  markAllAsRead(): void {
    const allIds = Array.from(new Set([...this.readIds(), ...this.items().map((item) => item.id)]));
    this.readIds.set(allIds);
    this.saveIdList(READ_STORAGE_KEY, allIds);
  }

  dismiss(id: string): void {
    if (this.dismissedIds().includes(id)) {
      return;
    }
    const next = [...this.dismissedIds(), id];
    this.dismissedIds.set(next);
    this.saveIdList(DISMISSED_STORAGE_KEY, next);
  }

  restoreDefaults(): void {
    this.dismissedIds.set([]);
    this.readIds.set([]);
    this.saveIdList(DISMISSED_STORAGE_KEY, []);
    this.saveIdList(READ_STORAGE_KEY, []);
  }

  updatePreference<K extends keyof NotificationPreferences>(
    key: K,
    value: NotificationPreferences[K],
  ): void {
    const next = { ...this.preferences(), [key]: value };
    this.preferences.set(next);
    if (isPlatformBrowser(this.platformId)) {
      try {
        localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors in restricted environments.
      }
    }
    if (key === 'browserNotifications' && value) {
      this.requestBrowserPermission();
    }
  }

  sendTestNotification(): void {
    const id = `test-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const newItem: Omit<NotificationItem, 'read'> = {
      id,
      title: 'Aviso de prueba — Canal activo',
      message: 'Las notificaciones en tiempo real de Trout están operando correctamente.',
      severity: this.preferences().criticalOnlyToast ? 'Critica' : 'Informativa',
      category: 'Sistema',
      dateLabel: 'Ahora',
      route: '/alertas',
      source: 'system',
    };

    this.customItems.update((list) => [newItem, ...list].slice(0, 8));

    if (
      isPlatformBrowser(this.platformId) &&
      this.preferences().browserNotifications &&
      typeof Notification !== 'undefined' &&
      Notification.permission === 'granted'
    ) {
      try {
        new Notification(newItem.title, { body: newItem.message });
      } catch {
        // Ignore Web Notification construction errors in headless/testing browsers.
      }
    }
  }

  requestBrowserPermission(): void {
    if (
      !isPlatformBrowser(this.platformId) ||
      typeof Notification === 'undefined' ||
      typeof Notification.requestPermission !== 'function'
    ) {
      return;
    }
    if (Notification.permission === 'default') {
      Notification.requestPermission().catch(() => undefined);
    }
  }

  private loadAlertsIfNeeded(): void {
    if (this.alertsLoaded || !this.alertsApi || !isPlatformBrowser(this.platformId)) {
      return;
    }
    this.alertsLoaded = true;
    this.alertsApi
      .getAlertas()
      .pipe(
        take(1),
        catchError(() => of([])),
      )
      .subscribe((alerts) => {
        const mapped: Omit<NotificationItem, 'read'>[] = alerts.slice(0, 6).map((alert) => ({
          id: `alert-${alert.id}`,
          title: alert.titulo,
          message: alert.descripcion,
          severity: alert.tipo,
          category: alert.estado,
          dateLabel: alert.fecha,
          route: '/alertas',
          source: 'alert',
        }));
        this.liveAlertItems.set(mapped);
      });
  }

  private loadPreferences(): NotificationPreferences {
    if (!isPlatformBrowser(this.platformId)) {
      return { ...DEFAULT_NOTIFICATION_PREFERENCES };
    }
    try {
      const raw = localStorage.getItem(PREFS_STORAGE_KEY);
      if (!raw) {
        return { ...DEFAULT_NOTIFICATION_PREFERENCES };
      }
      const parsed = JSON.parse(raw) as Partial<NotificationPreferences>;
      return {
        showBadge: parsed.showBadge ?? DEFAULT_NOTIFICATION_PREFERENCES.showBadge,
        animateBell: parsed.animateBell ?? DEFAULT_NOTIFICATION_PREFERENCES.animateBell,
        criticalOnlyToast:
          parsed.criticalOnlyToast ?? DEFAULT_NOTIFICATION_PREFERENCES.criticalOnlyToast,
        browserNotifications:
          parsed.browserNotifications ?? DEFAULT_NOTIFICATION_PREFERENCES.browserNotifications,
      };
    } catch {
      return { ...DEFAULT_NOTIFICATION_PREFERENCES };
    }
  }

  private loadIdList(key: string): string[] {
    if (!isPlatformBrowser(this.platformId)) {
      return [];
    }
    try {
      const raw = localStorage.getItem(key);
      if (!raw) {
        return [];
      }
      const parsed: unknown = JSON.parse(raw);
      return Array.isArray(parsed)
        ? parsed.filter((entry): entry is string => typeof entry === 'string')
        : [];
    } catch {
      return [];
    }
  }

  private saveIdList(key: string, ids: readonly string[]): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    try {
      localStorage.setItem(key, JSON.stringify(ids));
    } catch {
      // Ignore storage errors.
    }
  }
}
