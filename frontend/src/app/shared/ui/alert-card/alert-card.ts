import { NgClass } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { getAlertTypeStyle } from '../../constants/alert-styles.map';

/** Presentational alert card shared across featured alerts and home summary. */
@Component({
  selector: 'app-alert-card',
  imports: [NgClass],
  templateUrl: './alert-card.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block',
  },
})
export class AlertCard {
  readonly titulo = input.required<string>();
  readonly descripcion = input.required<string>();
  readonly tipo = input.required<string>();
  readonly metaRight = input<string>('');
  readonly footerText = input<string>('');
  readonly variant = input<'banner' | 'compact'>('banner');

  readonly style = computed(() => getAlertTypeStyle(this.tipo()));
}
