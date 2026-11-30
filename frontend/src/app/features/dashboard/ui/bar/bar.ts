import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-bar',
  imports: [],
  templateUrl: './bar.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './bar.css',
})
export class Bar {}
