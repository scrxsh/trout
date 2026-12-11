import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export type SkeletonVariant =
  | 'alert-cards'
  | 'news-hero'
  | 'news-detail'
  | 'home-news'
  | 'home-alerts'
  | 'map'
  | 'trends-metrics'
  | 'trends-chart';

@Component({
  selector: 'app-skeleton-loader',
  imports: [],
  templateUrl: './skeleton-loader.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block',
  },
})
export class SkeletonLoader {
  readonly variant = input.required<SkeletonVariant>();
  readonly count = input<number>(6);
  readonly label = input<string>('Cargando contenido');

  protected readonly slots = computed(() =>
    Array.from({ length: Math.max(1, this.count()) }, (_, index) => index),
  );
}
