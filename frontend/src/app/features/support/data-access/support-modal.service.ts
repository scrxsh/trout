import { Injectable, signal } from '@angular/core';
import { SupportSectionId } from './support.model';

@Injectable({
  providedIn: 'root',
})
export class SupportModalService {
  readonly isOpen = signal(false);
  readonly activeSection = signal<SupportSectionId>('faq');

  open(section?: SupportSectionId): void {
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

  selectSection(section: SupportSectionId): void {
    this.activeSection.set(section);
  }
}
