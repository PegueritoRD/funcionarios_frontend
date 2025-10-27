import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Provincia, Municipio, Funcionario } from '../models/provincia.model';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private baseUrl = 'http://localhost:3001/api';

  constructor(private http: HttpClient) { }

  // Provincias
  getProvincias(): Observable<Provincia[]> {
    const url = `${this.baseUrl}/provincias`;
    console.log('🌐 ApiService: Haciendo petición GET a:', url);
    return this.http.get<Provincia[]>(url);
  }

  getProvincia(id: number): Observable<Provincia> {
    return this.http.get<Provincia>(`${this.baseUrl}/provincias/${id}`);
  }

  // Municipios
  getMunicipios(): Observable<Municipio[]> {
    return this.http.get<Municipio[]>(`${this.baseUrl}/municipios`);
  }

  getMunicipiosByProvincia(provinciaId: number): Observable<Municipio[]> {
    const url = `${this.baseUrl}/municipios/provincia/${provinciaId}`;
    console.log('🏘️ ApiService: Haciendo petición GET a:', url);
    return this.http.get<Municipio[]>(url);
  }

  // Funcionarios
  getFuncionarios(): Observable<Funcionario[]> {
    return this.http.get<Funcionario[]>(`${this.baseUrl}/funcionarios`);
  }

  getFuncionariosByProvincia(provinciaId: number): Observable<Funcionario[]> {
    return this.http.get<Funcionario[]>(`${this.baseUrl}/provincias/${provinciaId}/funcionarios`);
  }

  getFuncionariosByMunicipio(municipioCode: string): Observable<Funcionario[]> {
    return this.http.get<Funcionario[]>(`${this.baseUrl}/municipios/${municipioCode}/funcionarios`);
  }

  getFuncionariosByProvinciaAndMunicipio(provinciaId: number, municipioId: number): Observable<Funcionario[]> {
    return this.http.get<Funcionario[]>(`${this.baseUrl}/provincias/${provinciaId}/municipios/${municipioId}/funcionarios`);
  }

  getFuncionario(id: number): Observable<Funcionario> {
    return this.http.get<Funcionario>(`${this.baseUrl}/funcionarios/${id}`);
  }

  createFuncionario(funcionario: Partial<Funcionario>): Observable<Funcionario> {
    return this.http.post<Funcionario>(`${this.baseUrl}/funcionarios`, funcionario);
  }

  updateFuncionario(id: number, funcionario: Partial<Funcionario>): Observable<Funcionario> {
    return this.http.put<Funcionario>(`${this.baseUrl}/funcionarios/${id}`, funcionario);
  }

  deleteFuncionario(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/funcionarios/${id}`);
  }
}
