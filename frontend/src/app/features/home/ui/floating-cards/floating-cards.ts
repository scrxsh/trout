import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-floating-cards',
  imports: [RouterLink],
  templateUrl: './floating-cards.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './floating-cards.css',
})
export class FloatingCards {
  
}
