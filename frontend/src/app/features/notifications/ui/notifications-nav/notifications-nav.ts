import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { NOTIFICATION_NAV_ITEMS, NotificationSectionId } from '../../data-access/notification.model';

@Component({
  selector: 'app-notifications-nav',
  imports: [],
  templateUrl: './notifications-nav.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotificationsNav {
  readonly activeSection = input.required<NotificationSectionId>();
  readonly sectionChange = output<NotificationSectionId>();

  protected readonly items = NOTIFICATION_NAV_ITEMS;

  protected selectSection(id: NotificationSectionId): void {
    this.sectionChange.emit(id);
  }
}
