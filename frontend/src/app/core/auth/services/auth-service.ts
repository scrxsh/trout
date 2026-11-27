import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { LoginRequest, LoginResponse } from '../models/login-model';
import { Observable, tap } from 'rxjs';
import { CookieService } from 'ngx-cookie-service';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root',
})

export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly cookieService = inject(CookieService);
  private readonly router = inject(Router);
  private readonly apiUrl = 'http://localhost:8080/api/v1/auth';
  private readonly tokenKey = 'jwt_token';

  //Estado de la sesión en toda la app
  readonly isAutenticated = signal<boolean>(this.cookieService.check(this.tokenKey));

    login(credentials: LoginRequest): Observable<LoginResponse>{
      return this.http.post<LoginResponse>(`${this.apiUrl}/login`, credentials).pipe(
        tap((res) => {
          if (res.jwt){
            this.cookieService.set(this.tokenKey, res.jwt, 7, '/');
            this.isAutenticated.set(true);
          }
        })
      );
    }

    //register()

    getToken(): string {
      return this.cookieService.get(this.tokenKey)
    }

    logout(): void {
      this.cookieService.delete(this.tokenKey, '/');
      this.isAutenticated.set(false);
      this.router.navigate(['/login']);
    }
}
