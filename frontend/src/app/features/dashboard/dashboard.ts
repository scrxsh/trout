import { ChangeDetectionStrategy, Component } from '@angular/core';
import { LastReport } from './ui/last-report/last-report';
import { Graphs } from './ui/graphs/graphs';
import { MGraphs } from './ui/m-graphs/m-graphs';
import { Kpis } from './ui/kpis/kpis';
import { Bar } from './ui/bar/bar';

@Component({
  selector: 'app-dashboard',
  imports: [LastReport, Graphs, MGraphs, Kpis, Bar],
  templateUrl: './dashboard.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './dashboard.css',
})
export class Dashboard {

}
