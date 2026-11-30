import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { SocialAuthorityItem, SocialTrendItem } from '../../data-access/social.model';

@Component({
  selector: 'app-trends-aside',
  imports: [],
  templateUrl: './trends-aside.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class TrendsAside {
  readonly searchQuery = input.required<string>();
  readonly trends = input.required<SocialTrendItem[]>();
  readonly authorities = input.required<SocialAuthorityItem[]>();

  readonly searchChange = output<string>();
  readonly selectTrend = output<string>();
  readonly toggleFollow = output<string>();

  readonly showAllTrends = signal(false);

  readonly visibleTrends = computed(() =>
    this.showAllTrends() ? this.trends() : this.trends().slice(0, 4),
  );

  onSearchInput(event: Event): void {
    const inputEl = event.target as HTMLInputElement;
    this.searchChange.emit(inputEl.value);
  }

  toggleTrendsVisibility(): void {
    this.showAllTrends.update((expanded) => !expanded);
  }
}
