import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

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
  readonly pathologyChange = output<string>();
}
