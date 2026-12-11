import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { PROFILE_NAV_ITEMS, ProfileSectionId } from '../../data-access/profile.model';

@Component({
  selector: 'app-profile-nav',
  imports: [],
  templateUrl: './profile-nav.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfileNav {
  readonly activeSection = input.required<ProfileSectionId>();
  readonly sectionChange = output<ProfileSectionId>();

  protected readonly items = PROFILE_NAV_ITEMS;

  protected selectSection(id: ProfileSectionId): void {
    this.sectionChange.emit(id);
  }
}
