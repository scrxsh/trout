import { NgClass } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Reusable card container for charts and analytical widgets. */
@Component({
  selector: 'app-chart-card',
  imports: [NgClass],
  templateUrl: './chart-card.html',
  styleUrl: './chart-card.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block min-w-0 h-full',
  },
})
export class ChartCard {
  readonly title = input.required<string>();
  readonly subtitle = input<string>('');
  readonly wrapperClass = input<string>('');
}
