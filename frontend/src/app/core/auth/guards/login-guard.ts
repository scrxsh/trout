import { inject, PLATFORM_ID } from "@angular/core";
import { CanActivateFn, Router } from "@angular/router";
import { AuthService } from "../services/auth-service";
import { isPlatformBrowser } from '@angular/common';

//Guardian, como si fuera un policia dice "oiga este punto esta protegido"

export const loginGuard: CanActivateFn = () => {

    const platformId = inject(PLATFORM_ID);
    const authService = inject(AuthService);
    const router = inject(Router);

    if (!isPlatformBrowser(platformId)) {
    return true;
    }

    let autenticaded = authService.isAutenticated();

    if(autenticaded){
        return true;
    } else {
        router.navigate(['/login']);
        return false; 
    }
}
