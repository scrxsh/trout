import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  PLATFORM_ID,
  computed,
  inject,
  viewChild,
} from '@angular/core';
import {
  DASHBOARD_BARRIOS,
  DASHBOARD_PERIOD_OPTIONS,
  DASHBOARD_TABS,
  DashboardBarrio,
  DashboardPeriodId,
  DashboardTabId,
} from '../../data-access/dashboard.model';
import { DashboardStateService } from '../../data-access/dashboard-state.service';

@Component({
  selector: 'app-bar',
  imports: [],
  templateUrl: './bar.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './bar.css',
  host: {
    '(document:keydown)': 'onGlobalKeydown($event)',
  },
})
export class Bar {
  protected readonly state = inject(DashboardStateService);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly searchInput = viewChild<ElementRef<HTMLInputElement>>('searchInput');

  protected readonly tabs = DASHBOARD_TABS;
  protected readonly periods = DASHBOARD_PERIOD_OPTIONS;
  protected readonly barrios = DASHBOARD_BARRIOS;

  protected readonly resultsBadge = computed(() => {
    const tab = this.state.activeTab();
    if (tab === 'perspectivas') {
      const total = this.state.filteredPerspectives().length;
      return `${total} ${total === 1 ? 'escenario' : 'escenarios'}`;
    }
    if (tab === 'reportes') {
      const total = this.state.filteredReports().length;
      return `${total} ${total === 1 ? 'reporte' : 'reportes'}`;
    }
    const total = this.state.filteredRecords().length;
    return `${total} ${total === 1 ? 'registro' : 'registros'}`;
  });

  protected selectTab(tab: DashboardTabId): void {
    this.state.setTab(tab);
  }

  protected onPeriodChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value as DashboardPeriodId;
    this.state.setPeriod(value);
  }

  protected onBarrioChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value as DashboardBarrio;
    this.state.setBarrio(value);
  }

  protected onSearchInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.state.setSearch(value);
  }

  protected clearSearch(): void {
    this.state.setSearch('');
    this.searchInput()?.nativeElement.focus();
  }

  protected onGlobalKeydown(event: KeyboardEvent): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      const inputEl = this.searchInput()?.nativeElement;
      if (!inputEl) {
        return;
      }
      event.preventDefault();
      inputEl.focus();
      inputEl.select();
    }
  }
}
