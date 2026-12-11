import { NgClass } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Reusable KPI summary card with customizable visualization slot. */
@Component({
  selector: 'app-kpi-card',
  imports: [NgClass],
  templateUrl: './kpi-card.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block h-full',
  },
})
export class KpiCard {
  readonly label = input.required<string>();
  readonly labelClass = input<string>('text-tertiary');
  readonly value = input.required<string>();
  readonly valueSuffix = input<string>('');
  readonly icon = input.required<string>();
  readonly iconContainerClass = input<string>('bg-primary-container text-on-primary-container');
  readonly trendIcon = input<string>('');
  readonly trendText = input<string>('');
  readonly trendClass = input<string>('text-primary');
}
