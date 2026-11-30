import { NgClass } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { TrendFeatureWeight, TrendGranularity, TrendTopologyLayer } from '../../data-access/trends.model';

@Component({
  selector: 'app-forecast-chart',
  imports: [NgClass],
  templateUrl: './forecast-chart.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block',
  },
})
export class ForecastChart {
  readonly granularity = input.required<TrendGranularity>();
  readonly features = input.required<readonly TrendFeatureWeight[]>();
  readonly topology = input.required<readonly TrendTopologyLayer[]>();
  readonly granularityChange = output<TrendGranularity>();

  readonly granularityOptions: readonly { value: TrendGranularity; label: string }[] = [
    { value: 'days', label: 'Días' },
    { value: 'weeks', label: 'Semanas' },
    { value: 'months', label: 'Meses' },
  ];
}
