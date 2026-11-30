import { NgClass } from '@angular/common';
import { Component, ChangeDetectionStrategy, inject, signal} from '@angular/core';
import { ThemeService } from '@core/theme/services/theme.service';
@Component({
  selector: 'app-navbar',
  imports: [NgClass],
  templateUrl: './navbar.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './navbar.css',
})
export class Navbar {

  private themeService = inject(ThemeService)

  //Animaciones
  shakeDarkMode = signal(false);

  startShakeDarkMode () : void {
    this.shakeDarkMode.set(true);
  }

  shakeUser = signal(false);

  startShakeUser () : void {
    this.shakeUser.set(true);
  }

  cambiarTema(){
    this.themeService.toggleTheme();
  }

  isDarkMode() {
    return this.themeService.isDark();
  }

}
