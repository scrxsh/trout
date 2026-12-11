import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { Router } from '@angular/router';
import {
  closeNativeDialog,
  getAlertTypeStyle,
  isBackdropClickOutsideDialog,
  openNativeDialog,
} from '@shared/index';
import {
  NOTIFICATION_NAV_ITEMS,
  NotificationFilterId,
  NotificationItem,
  NotificationPreferences,
  NotificationSectionId,
} from './data-access/notification.model';
import { NotificationsService } from './data-access/notifications.service';
import { NotificationsNav } from './ui/notifications-nav/notifications-nav';

@Component({
  selector: 'app-notifications',
  imports: [NotificationsNav],
  templateUrl: './notifications.html',
  styleUrl: './notifications.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown.escape)': 'close()',
  },
})
export class Notifications {
  private readonly dialogRef = viewChild<ElementRef<HTMLDialogElement>>('dialogEl');
  protected readonly notifications = inject(NotificationsService);
  private readonly router = inject(Router, { optional: true });

  protected readonly activeSection = this.notifications.activeSection;
  protected readonly activeSectionLabel = computed(
    () =>
      NOTIFICATION_NAV_ITEMS.find((item) => item.id === this.activeSection())?.label ?? 'Bandeja',
  );

  protected readonly mostrarFiltros = signal(false);
  protected readonly filter = signal<NotificationFilterId>('all');
  protected readonly activeFiltersCount = computed(() => (this.filter() !== 'all' ? 1 : 0));
  protected readonly feedbackMessage = signal<string | null>(null);
  protected readonly getTypeStyle = getAlertTypeStyle;

  constructor() {
    afterNextRender(() => {
      openNativeDialog(this.dialogRef()?.nativeElement);
    });
  }

  protected readonly filteredInbox = computed<readonly NotificationItem[]>(() => {
    const mode = this.filter();
    const list = this.notifications.items();
    if (mode === 'unread') {
      return list.filter((item) => !item.read);
    }
    if (mode === 'critical') {
      return list.filter((item) => item.severity === 'Critica');
    }
    return list;
  });

  protected close(): void {
    closeNativeDialog(this.dialogRef()?.nativeElement);
    this.notifications.close();
  }

  protected onDialogCancel(event: Event): void {
    event.preventDefault();
    this.close();
  }

  protected onDialogClose(): void {
    if (this.notifications.isOpen()) {
      this.notifications.close();
    }
  }

  protected onDialogClick(event: MouseEvent): void {
    if (isBackdropClickOutsideDialog(event, this.dialogRef()?.nativeElement)) {
      this.close();
    }
  }

  protected selectSection(section: NotificationSectionId): void {
    this.feedbackMessage.set(null);
    this.notifications.selectSection(section);
  }

  protected openItem(item: NotificationItem): void {
    this.notifications.markAsRead(item.id);
    this.notifications.close();
    this.router?.navigateByUrl(item.route);
  }

  protected toggleItemRead(event: Event, id: string): void {
    event.stopPropagation();
    this.notifications.toggleRead(id);
  }

  protected dismissItem(event: Event, id: string): void {
    event.stopPropagation();
    this.notifications.dismiss(id);
  }

  protected markAllRead(): void {
    this.notifications.markAllAsRead();
    this.feedbackMessage.set('Todo marcado como leído.');
  }

  protected restoreAll(): void {
    this.notifications.restoreDefaults();
    this.feedbackMessage.set('Avisos restaurados.');
  }

  protected togglePref(key: keyof NotificationPreferences): void {
    const current = this.notifications.preferences()[key];
    this.notifications.updatePreference(key, !current);
    this.feedbackMessage.set('Preferencias actualizadas.');
  }

  protected sendTest(): void {
    this.notifications.sendTestNotification();
    this.feedbackMessage.set('Aviso de prueba enviado.');
  }

  protected goToAlerts(): void {
    this.notifications.close();
    this.router?.navigateByUrl('/alertas');
  }
}
