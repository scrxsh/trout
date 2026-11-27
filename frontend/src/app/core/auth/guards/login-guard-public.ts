import { inject, PLATFORM_ID } from "@angular/core";
import { CanActivateFn, Router } from "@angular/router";
import { AuthService } from "../services/auth-service";
import { isPlatformBrowser } from '@angular/common';

//Guardian, como si fuera un policia dice "oiga este punto esta protegido", en este caso acceso de logeo sin volver a login

export const loginPublicGuard: CanActivateFn = () => {

    const platformId = inject(PLATFORM_ID);
    const authService = inject(AuthService);
    const router = inject(Router);


    if (!isPlatformBrowser(platformId)) {
        return true;
    }

    let autenticaded = authService.isAutenticated();

    if(autenticaded){
        router.navigate(['/inicio']);
        return false;
    }
    return true;
}
