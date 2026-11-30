import { NgClass } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TrendMetricCard } from '../../data-access/trends.model';

@Component({
  selector: 'app-metric-cards',
  imports: [NgClass],
  templateUrl: './metric-cards.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block',
  },
})
export class MetricCards {
  readonly metrics = input.required<readonly TrendMetricCard[]>();
}
