import { NgClass } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ThemeService } from '@core/theme/services/theme.service';
import { FloatingCards } from './ui/floating-cards/floating-cards';
import { KeyInsights } from './ui/key-insights/key-insights';
import { ContentRow } from './ui/content-row/content-row';
@Component({
  selector: 'app-home',
  imports: [NgClass, FloatingCards, KeyInsights, ContentRow],
  templateUrl: './home.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './home.css',
})
export class Home {

  themeService = inject(ThemeService);

  isDarkMode() {
    return this.themeService.isDark();
  }

}
