import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-last-report',
  imports: [RouterLink],
  templateUrl: './last-report.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './last-report.css',
})
export class LastReport {
  readonly dismissed = signal(false);

  dismiss(): void {
    this.dismissed.set(true);
  }
}
