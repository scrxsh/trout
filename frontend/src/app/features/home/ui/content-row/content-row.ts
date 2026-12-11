import { DatePipe, NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { type Alerta } from '@features/alerts';
import { type Noticia } from '@features/feed';
import { AlertCard, SkeletonLoader } from '@shared/index';

@Component({
  selector: 'app-content-row',
  imports: [DatePipe, NgOptimizedImage, RouterLink, AlertCard, SkeletonLoader],
  templateUrl: './content-row.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  styleUrl: './content-row.css',
})
export class ContentRow {
  readonly noticias = input<readonly Noticia[]>([]);
  readonly alerts = input<readonly Alerta[]>([]);
  readonly isLoadingNews = input<boolean>(false);
  readonly isLoadingAlerts = input<boolean>(false);

  readonly orderedNews = computed(() =>
    [...this.noticias()].sort(
      (a, b) => (b.fecha ?? '').localeCompare(a.fecha ?? '') || b.id - a.id,
    ),
  );
  readonly latestNews = computed(() => this.orderedNews()[0] ?? null);
  readonly secondaryNews = computed(() => this.orderedNews().slice(1, 3));
  readonly featuredAlerts = computed(() => this.alerts().slice(0, 3));
}
