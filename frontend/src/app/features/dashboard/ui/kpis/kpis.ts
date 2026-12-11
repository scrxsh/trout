import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { KpiCard } from '@shared/index';
import { DashboardStateService } from '../../data-access/dashboard-state.service';

@Component({
  selector: 'app-kpis',
  imports: [KpiCard],
  templateUrl: './kpis.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './kpis.css',
})
export class Kpis {
  protected readonly state = inject(DashboardStateService);
  protected readonly kpis = this.state.kpis;
}
