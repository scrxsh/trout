import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { DashboardStateService } from './data-access/dashboard-state.service';
import { Bar } from './ui/bar/bar';
import { Graphs } from './ui/graphs/graphs';
import { Kpis } from './ui/kpis/kpis';
import { LastReport } from './ui/last-report/last-report';
import { MGraphs } from './ui/m-graphs/m-graphs';
import { Perspectives } from './ui/perspectives/perspectives';
import { Reports } from './ui/reports/reports';

@Component({
  selector: 'app-dashboard',
  imports: [LastReport, Bar, Kpis, Graphs, MGraphs, Perspectives, Reports],
  templateUrl: './dashboard.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './dashboard.css',
})
export class Dashboard {
  protected readonly state = inject(DashboardStateService);
}
