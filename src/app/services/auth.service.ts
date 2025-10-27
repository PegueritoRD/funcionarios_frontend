import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, BehaviorSubject, tap } from 'rxjs';
import { Usuario, LoginRequest, RegisterRequest, AuthResponse, RegisterResponse } from '../models/auth.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private baseUrl = 'http://localhost:3001/api';
  private currentUserSubject = new BehaviorSubject<Usuario | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(private http: HttpClient) {
    console.log('🔧 Inicializando AuthService...');
    this.loadUserFromStorage();
  }

  register(registerData: RegisterRequest): Observable<RegisterResponse> {
    console.log('🔐 Registrando usuario:', registerData.email);
    return this.http.post<RegisterResponse>(`${this.baseUrl}/auth/register`, registerData);
  }

  login(loginData: LoginRequest): Observable<AuthResponse> {
    console.log('🔐 Iniciando sesión:', loginData.email);
    return this.http.post<AuthResponse>(`${this.baseUrl}/auth/login`, loginData)
      .pipe(
        tap(response => {
          if (response.token && response.usuario) {
            this.setSession(response.token, response.usuario);
          }
        })
      );
  }

  logout(): void {
    console.log('🚪 Cerrando sesión');
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.currentUserSubject.next(null);
  }

  getProfile(): Observable<Usuario> {
    return this.http.get<Usuario>(`${this.baseUrl}/auth/profile`, {
      headers: this.getAuthHeaders()
    });
  }

  isAuthenticated(): boolean {
    const token = this.getToken();
    if (!token) return false;

    // Verificar si el token no ha expirado
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const currentTime = Math.floor(Date.now() / 1000);
      return payload.exp > currentTime;
    } catch (error) {
      console.error('Error verificando token:', error);
      return false;
    }
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  getCurrentUser(): Usuario | null {
    return this.currentUserSubject.value;
  }

  getUserProvincia(): number | null {
    const user = this.getCurrentUser();
    return user ? (user.IDProvincia || null) : null;
  }

  isAdmin(): boolean {
    const user = this.getCurrentUser();
    return user ? user.rol === 'admin' : false;
  }

  isProvincial(): boolean {
    const user = this.getCurrentUser();
    return user ? user.rol === 'provincial' : false;
  }

  canAccessProvincia(provinciaId: number): boolean {
    if (this.isAdmin()) return true;
    
    const userProvincia = this.getUserProvincia();
    return userProvincia === provinciaId;
  }

  canAccessAllProvincias(): boolean {
    return this.isAdmin();
  }

  private setSession(token: string, usuario: Usuario): void {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(usuario));
    this.currentUserSubject.next(usuario);
    console.log('✅ Sesión establecida para:', usuario.email);
  }

  private loadUserFromStorage(): void {
    console.log('📂 Cargando usuario desde localStorage...');
    const token = this.getToken();
    const userStr = localStorage.getItem('user');
    
    console.log('🎫 Token en storage:', token ? 'Existe' : 'No existe');
    console.log('👤 Usuario en storage:', userStr ? 'Existe' : 'No existe');
    
    if (token && userStr && this.isAuthenticated()) {
      try {
        const user = JSON.parse(userStr);
        this.currentUserSubject.next(user);
        console.log('✅ Usuario cargado desde localStorage:', user.email, 'Provincia:', user.IDProvincia);
      } catch (error) {
        console.error('❌ Error cargando usuario desde localStorage:', error);
        this.logout();
      }
    } else {
      console.log('⚠️ No se pudo cargar usuario - token o usuario faltante');
      // No hacer logout automático aquí para evitar loops
      this.currentUserSubject.next(null);
    }
  }

  private getAuthHeaders(): HttpHeaders {
    const token = this.getToken();
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
  }
}
