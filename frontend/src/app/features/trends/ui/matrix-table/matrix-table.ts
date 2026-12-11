import { NgClass } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { TerritorialProjectionRow } from '../../data-access/trends.model';

@Component({
  selector: 'app-matrix-table',
  imports: [NgClass],
  templateUrl: './matrix-table.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block',
  },
})
export class MatrixTable {
  readonly rows = input.required<readonly TerritorialProjectionRow[]>();
  readonly exportCsv = output<void>();
}
