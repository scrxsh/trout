import { Injectable, signal } from '@angular/core';
import { ProfileSectionId } from './profile.model';

@Injectable({
  providedIn: 'root',
})
export class ProfileModalService {
  readonly isOpen = signal(false);
  readonly activeSection = signal<ProfileSectionId>('account');

  open(section?: ProfileSectionId): void {
    if (section) {
      this.activeSection.set(section);
    }
    this.isOpen.set(true);
  }

  close(): void {
    this.isOpen.set(false);
  }

  toggle(): void {
    this.isOpen.update((open) => !open);
  }

  selectSection(section: ProfileSectionId): void {
    this.activeSection.set(section);
  }
}
