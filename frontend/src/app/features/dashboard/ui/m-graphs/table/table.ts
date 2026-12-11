import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { DashboardStateService } from '../../../data-access/dashboard-state.service';

@Component({
  selector: 'app-table',
  imports: [CommonModule],
  templateUrl: './table.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block min-w-0 h-full' },
  styleUrl: './table.css',
})
export class Table {
  protected readonly state = inject(DashboardStateService);
  protected readonly facts = this.state.riskFactors;

  stateColor: Record<string, string> = {
    Crítico: 'text-status-critical',
    Alto: 'text-status-warning',
    Moderado: 'text-status-info',
    'En control': 'text-status-success',
    Bajo: 'text-on-surface-variant',
  };

  bgStateColor: Record<string, string> = {
    Crítico: 'bg-status-critical',
    Alto: 'bg-status-warning',
    Moderado: 'bg-status-info',
    'En control': 'bg-status-success',
    Bajo: 'bg-outline',
  };

  spanFact: Record<string, string> = {
    Crítico: 'bg-status-critical-container text-on-status-critical-container border-status-critical/25',
    Alto: 'bg-status-warning-container text-on-status-warning-container border-status-warning/25',
    Moderado: 'bg-status-info-container text-on-status-info-container border-status-info/25',
    'En control': 'bg-status-success-container text-on-status-success-container border-status-success/25',
    Bajo: 'bg-surface-container text-on-surface-variant border-outline-variant/60',
  };

  protected openMitigationPlan(): void {
    this.state.setTab('perspectivas');
  }
}
