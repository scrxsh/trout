import { ChangeDetectionStrategy, Component } from '@angular/core';
import { KpiCard } from '@shared/index';

@Component({
  selector: 'app-kpis',
  imports: [KpiCard],
  templateUrl: './kpis.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './kpis.css',
})
export class Kpis {}
