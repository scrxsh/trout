import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { SUPPORT_NAV_ITEMS, SupportSectionId } from '../../data-access/support.model';

@Component({
  selector: 'app-support-nav',
  imports: [],
  templateUrl: './support-nav.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SupportNav {
  readonly activeSection = input.required<SupportSectionId>();
  readonly sectionChange = output<SupportSectionId>();

  protected readonly items = SUPPORT_NAV_ITEMS;

  protected selectSection(id: SupportSectionId): void {
    this.sectionChange.emit(id);
  }
}
