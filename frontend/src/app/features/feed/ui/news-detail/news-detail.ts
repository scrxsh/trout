import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { rxResource, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { SkeletonLoader } from '@shared/index';
import { FeedApiService } from '../../data-access/feed-api.service';

@Component({
  selector: 'app-news-detail',
  imports: [DatePipe, RouterLink, SkeletonLoader],
  templateUrl: './news-detail.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NewsDetail {
  private readonly route = inject(ActivatedRoute);
  private readonly feedApi = inject(FeedApiService);

  private readonly paramMap = toSignal(this.route.paramMap, {
    initialValue: this.route.snapshot.paramMap,
  });

  readonly newsId = computed(() => {
    const parsed = Number(this.paramMap()?.get('id'));
    return Number.isInteger(parsed) && parsed > 0 ? parsed : undefined;
  });

  private readonly noticiaResource = rxResource({
    params: () => this.newsId(),
    stream: ({ params: id }) => this.feedApi.getNoticiaById(id),
  });

  readonly noticia = computed(() => this.noticiaResource.value() ?? null);
  readonly isLoading = this.noticiaResource.isLoading;
  readonly error = computed(() =>
    this.noticiaResource.error() ? 'No se pudo cargar la noticia solicitada.' : null,
  );

  reload(): void {
    this.noticiaResource.reload();
  }
}
