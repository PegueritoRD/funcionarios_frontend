import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../../environments/environment';

interface DashboardStats {
  totalFuncionarios: number;
  totalProvincias: number;
  totalMunicipios: number;
  totalConsultas?: number;
}

@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  private apiUrl = environment.apiUrl || 'http://localhost:3001/api';

  constructor(private http: HttpClient) { }

  getDashboardStats(): Observable<DashboardStats> {
    // Obtener token directamente
    const token = localStorage.getItem('token');
    console.log('🎫 DashboardService - Token:', token ? 'Existe' : 'No existe');
    
    if (!token) {
      console.log('🚫 No hay token, devolviendo stats vacías');
      return of({
        totalFuncionarios: 0,
        totalProvincias: 0,
        totalMunicipios: 0,
        totalConsultas: 0
      });
    }

    const headers = {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    };

    console.log('🔄 Haciendo petición a:', `${this.apiUrl}/dashboard/stats`);
    
    return this.http.get<DashboardStats>(`${this.apiUrl}/dashboard/stats`, { headers }).pipe(
      catchError(error => {
        console.error('❌ Error fetching dashboard stats:', error);
        const fallbackStats: DashboardStats = {
          totalFuncionarios: 0,
          totalProvincias: 0,
          totalMunicipios: 0,
          totalConsultas: 0
        };
        return of(fallbackStats);
      })
    );
  }

  getStatsByProvincia(provinciaId: number): Observable<DashboardStats> {
    const token = localStorage.getItem('token');
    console.log('🎫 DashboardService - Token para provincia:', token ? 'Existe' : 'No existe');
    
    if (!token) {
      console.log('🚫 No hay token para provincia, devolviendo stats vacías');
      return of({
        totalFuncionarios: 0,
        totalProvincias: 1,
        totalMunicipios: 0,
        totalConsultas: 0
      });
    }

    const headers = {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    };

    console.log('🔄 Haciendo petición provincia a:', `${this.apiUrl}/dashboard/stats/provincia/${provinciaId}`);
    
    return this.http.get<DashboardStats>(`${this.apiUrl}/dashboard/stats/provincia/${provinciaId}`, { headers }).pipe(
      catchError(error => {
        console.error('❌ Error fetching provincia stats:', error);
        const fallbackStats: DashboardStats = {
          totalFuncionarios: 0,
          totalProvincias: 1,
          totalMunicipios: 0,
          totalConsultas: 0
        };
        return of(fallbackStats);
      })
    );
  }

  getStatsByMunicipio(municipioId: number): Observable<DashboardStats> {
    const token = localStorage.getItem('token');
    console.log('🎫 DashboardService - Token para municipio:', token ? 'Existe' : 'No existe');
    
    if (!token) {
      console.log('🚫 No hay token para municipio, devolviendo stats vacías');
      return of({
        totalFuncionarios: 0,
        totalProvincias: 1,
        totalMunicipios: 1,
        totalConsultas: 0
      });
    }

    const headers = {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    };

    console.log('🔄 Haciendo petición municipio a:', `${this.apiUrl}/dashboard/stats/municipio/${municipioId}`);
    
    return this.http.get<DashboardStats>(`${this.apiUrl}/dashboard/stats/municipio/${municipioId}`, { headers }).pipe(
      catchError(error => {
        console.error('❌ Error fetching municipio stats:', error);
        const fallbackStats: DashboardStats = {
          totalFuncionarios: 0,
          totalProvincias: 1,
          totalMunicipios: 1,
          totalConsultas: 0
        };
        return of(fallbackStats);
      })
    );
  }
}
