import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { AuthService } from '@core/auth/services/auth.service';
import { type Alerta, AlertsApiService } from '@features/alerts';
import { FeedApiService, type Noticia } from '@features/feed';
import { ContentRow } from './ui/content-row/content-row';
import { FloatingCards } from './ui/floating-cards/floating-cards';
import { KeyInsights } from './ui/key-insights/key-insights';

@Component({
  selector: 'app-home',
  imports: [RouterLink, FloatingCards, ContentRow, KeyInsights],
  templateUrl: './home.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './home.css',
})
export class Home {
  private readonly newsService = inject(FeedApiService);
  private readonly alertsService = inject(AlertsApiService);
  private readonly authService = inject(AuthService, { optional: true });

  private readonly noticiasResource = rxResource({
    stream: () => this.newsService.getNoticias(),
  });

  private readonly alertsResource = rxResource({
    stream: () => this.alertsService.getAlertas(),
  });

  readonly isLoadingNews = this.noticiasResource.isLoading;
  readonly isLoadingAlerts = this.alertsResource.isLoading;

  readonly noticias = computed<readonly Noticia[]>(() => this.noticiasResource.value() ?? []);
  readonly orderedNews = computed<readonly Noticia[]>(() =>
    [...this.noticias()].sort(
      (a, b) => (b.fecha ?? '').localeCompare(a.fecha ?? '') || b.id - a.id,
    ),
  );

  readonly alerts = computed<readonly Alerta[]>(() => this.alertsResource.value() ?? []);
  readonly activeAlertsCount = computed(
    () => this.alerts().filter((a) => a.estado?.toLowerCase() === 'activa').length,
  );
  readonly featuredAlertsCount = computed(() => this.alerts().filter((a) => a.destacada).length);
  readonly priorityAlert = computed(() => this.alerts().find((a) => a.destacada) ?? null);

  readonly greetingName = computed(() => {
    const name = this.authService?.currentUser()?.name?.trim();
    if (!name || name === 'Usuario Trout') {
      return null;
    }
    return name.split(/\s+/)[0] ?? null;
  });
}
