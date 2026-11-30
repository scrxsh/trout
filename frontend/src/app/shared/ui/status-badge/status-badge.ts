import { NgClass } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Reusable status/category pill badge with optional Material icon. */
@Component({
  selector: 'app-status-badge',
  imports: [NgClass],
  templateUrl: './status-badge.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'inline-flex',
  },
})
export class StatusBadge {
  readonly label = input.required<string>();
  readonly variantClass = input<string>('bg-surface-container text-on-surface');
  readonly icon = input<string | null>(null);
  readonly iconClass = input<string>('text-[14px]!');
  readonly pillClass = input<string>('rounded-full text-xs font-bold px-3 py-1');
}
