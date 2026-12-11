import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';

@Component({
  selector: 'app-trends-header',
  imports: [],
  templateUrl: './trends-header.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block',
  },
})
export class TrendsHeader {
  readonly pathologies = input.required<readonly string[]>();
  readonly selectedPathology = input.required<string>();
  readonly f1Score = input<string>('94.8%');
  readonly windowLabel = input<string>('30 Días');
  readonly isRetraining = input<boolean>(false);

  readonly pathologyChange = output<string>();
  readonly retrain = output<void>();

  readonly mostrarFiltros = signal(false);
  readonly hasCustomPathology = computed(
    () => this.selectedPathology() !== this.pathologies()[0],
  );
}
