import { HttpInterceptorFn } from "@angular/common/http";
import { inject } from "@angular/core";
import { AuthService } from "../services/auth-service";


//Interceptor de seguridad para comunicarse idealmente con spring boot
//Como se haria en postman o en bruno, pero permanante para los endpoints protegidos

export const loginInterceptor: HttpInterceptorFn = (req, next) => {
    const authService = inject(AuthService);
    const token = authService.getToken();

    //Si hay token, clonar la peticion y añadirla a la cabecera, para que siempre la haga como en postman, cada vez que toca hacer la peticion pedia el token
    if(token){
        const requestCloned = req.clone({
            setHeaders: {
                Authorization: `Bearer ${token}`
            }
        });
        return next(requestCloned);
    }
    // Si no hay token normal, se deja sin autorizacion
    return next(req);
}
