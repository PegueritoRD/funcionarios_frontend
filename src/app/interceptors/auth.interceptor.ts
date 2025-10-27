import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    // Obtener el token
    const token = this.authService.getToken();
    
    console.log('🔄 Interceptor - URL:', req.url);
    console.log('🎫 Interceptor - Token:', token ? 'Existe' : 'No existe');
    console.log('🔐 Interceptor - Autenticado:', this.authService.isAuthenticated());

    // Clonar la petición y agregar el token si existe
    let authReq = req;
    if (token && this.authService.isAuthenticated()) {
      authReq = req.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`
        }
      });
      console.log('✅ Interceptor - Token agregado a la petición');
    } else {
      console.log('⚠️ Interceptor - No se agregó token (token o auth faltante)');
    }

    // Continuar con la petición y manejar errores
    return next.handle(authReq).pipe(
      catchError((error: HttpErrorResponse) => {
        // Si el token es inválido o expiró (401), cerrar sesión
        if (error.status === 401 && this.authService.isAuthenticated()) {
          console.log('🚫 Token expirado o inválido, cerrando sesión');
          this.authService.logout();
          this.router.navigate(['/login']);
        }

        // Si no tiene permisos (403)
        if (error.status === 403) {
          console.log('🚫 Acceso denegado por permisos');
        }

        return throwError(() => error);
      })
    );
  }
}
