import { ChangeDetectionStrategy, Component } from '@angular/core';
import { AsideHeatmap } from './ui/aside-heatmap/aside-heatmap';
import { HeatmapInteractions } from './ui/heatmap-interactions/heatmap-interactions';

@Component({
  selector: 'app-geo',
  imports: [HeatmapInteractions, AsideHeatmap],
  templateUrl: './geo.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './geo.css',
})
export class Geo {}
