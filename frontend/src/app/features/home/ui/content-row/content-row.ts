import { DatePipe, NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { AlertsApiService } from '@features/alerts';
import { FeedApiService } from '@features/feed';
import { AlertCard } from '@shared/index';

@Component({
  selector: 'app-content-row',
  imports: [NgOptimizedImage, DatePipe, RouterLink, AlertCard],
  templateUrl: './content-row.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './content-row.css',
})
export class ContentRow {
  private readonly newsService = inject(FeedApiService);
  private readonly alertsService = inject(AlertsApiService);

  private readonly noticiasResource = rxResource({
    stream: () => this.newsService.getNoticias(),
  });

  readonly noticias = computed(() => this.noticiasResource.value() ?? []);

  featuredNews = computed(() => {
    const featuredNews = this.noticiasResource.value() ?? [];
    return featuredNews.slice(0, 2);
  });

  private readonly alertsResource = rxResource({
    stream: () => this.alertsService.getAlertas(),
  });

  readonly alerts = computed(() => this.alertsResource.value() ?? []);

  featuredAlerts = computed(() => {
    const alerts = this.alertsResource.value() ?? [];
    return alerts.slice(0, 3);
  });
}
