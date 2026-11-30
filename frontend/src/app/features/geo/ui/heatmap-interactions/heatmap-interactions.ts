import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Heatmap } from '../heatmap/heatmap';

@Component({
  selector: 'app-heatmap-interactions',
  imports: [Heatmap],
  templateUrl: './heatmap-interactions.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './heatmap-interactions.css',
})
export class HeatmapInteractions {}
