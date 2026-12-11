import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { SupportModalService, type SupportSectionId } from '@features/support';

@Component({
  selector: 'app-footer',
  imports: [],
  templateUrl: './footer.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './footer.css',
})
export class Footer {
  private readonly supportModal = inject(SupportModalService);

  protected openSupport(section: SupportSectionId): void {
    this.supportModal.open(section);
  }
}
