import { DatePipe, NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Noticia } from '../../data-access/news.model';

/** Presentational card for an epidemiological feed article. */
@Component({
  selector: 'app-news-card',
  imports: [DatePipe, NgOptimizedImage, RouterLink],
  templateUrl: './news-card.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block h-full',
  },
})
export class NewsCard {
  readonly noticia = input.required<Noticia>();
  readonly highlight = input<boolean>(false);
  readonly variant = input<'hero' | 'editorial' | 'compact'>('editorial');
}
