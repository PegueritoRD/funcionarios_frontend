import { Component, OnInit, Output, EventEmitter, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { DashboardService } from '../../services/dashboard.service';
import { AuthService } from '../../services/auth.service';
import { Provincia, Municipio } from '../../models/provincia.model';
import { Usuario } from '../../models/auth.model';

interface DashboardStats {
  totalFuncionarios: number;
  totalProvincias: number;
  totalMunicipios: number;
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss'
})
export class SidebarComponent implements OnInit {
  @Input() currentUser: Usuario | null = null;
  @Input() isAuthenticated = false;
  @Output() filterChange = new EventEmitter<any>();
  @Output() logout = new EventEmitter<void>();

  dashboardStats: DashboardStats = {
    totalFuncionarios: 0,
    totalProvincias: 0,
    totalMunicipios: 0
  };

  // Filtros
  activeFilter: string = 'all';
  
  // Datos para filtros
  provincias: Provincia[] = [];
  municipios: Municipio[] = [];
  selectedProvinciaId: number | null = null;
  selectedMunicipioId: number | null = null;
  
  // Usuario autenticado
  userProvinciaOnly = false;
  
  lastUpdate: Date = new Date();

  constructor(
    private dashboardService: DashboardService,
    private apiService: ApiService,
    private authService: AuthService
  ) {}

  ngOnInit() {
    this.checkAuthentication();
    this.loadDashboardStats();
    this.loadProvincias();
    this.updateLastUpdate();
  }

  checkAuthentication() {
    if (this.isAuthenticated && this.currentUser) {
      if (!this.authService.isAdmin()) {
        // Usuario provincial: restringir a su provincia
        this.userProvinciaOnly = true;
        this.selectedProvinciaId = this.currentUser.IDProvincia || null;
        console.log('🔒 Usuario provincial restringido a provincia:', this.currentUser.IDProvincia);
        
        // Emitir inmediatamente el filtro de provincia para usuarios provinciales
        if (this.selectedProvinciaId) {
          setTimeout(() => {
            this.emitLocationFilter();
          }, 100); // Pequeño delay para asegurar que los datos estén cargados
        }
      }
    }
  }

  onLogout() {
    this.logout.emit();
  }

  loadDashboardStats() {
    this.dashboardService.getDashboardStats().subscribe({
      next: (stats) => {
        this.dashboardStats = stats;
      },
      error: (error) => {
        console.error('Error loading dashboard stats:', error);
        // Valores por defecto para demo
        this.dashboardStats = {
          totalFuncionarios: 8,
          totalProvincias: 1,
          totalMunicipios: 5
        };
      }
    });
  }

  loadProvincias() {
    this.apiService.getProvincias().subscribe({
      next: (provincias) => {
        if (this.userProvinciaOnly && this.currentUser) {
          // Filtrar solo la provincia del usuario
          this.provincias = provincias.filter(p => p.ID === this.currentUser!.IDProvincia);
          // Cargar municipios automáticamente
          this.loadMunicipios();
        } else {
          // Admin o usuario no autenticado: todas las provincias
          this.provincias = provincias;
        }
      },
      error: (error) => {
        console.error('Error loading provincias:', error);
      }
    });
  }

  onProvinciaChange() {
    this.selectedMunicipioId = null;
    this.municipios = [];
    
    if (this.selectedProvinciaId) {
      this.loadMunicipios();
      // Emitir inmediatamente el filtro de provincia
      this.emitLocationFilter();
    } else {
      // Si no hay provincia seleccionada, limpiar filtros
      this.emitLocationFilter();
    }
  }

  onMunicipioChange() {
    this.emitLocationFilter();
  }

  loadMunicipios() {
    if (this.selectedProvinciaId) {
      this.apiService.getMunicipiosByProvincia(this.selectedProvinciaId).subscribe({
        next: (municipios) => {
          this.municipios = municipios;
        },
        error: (error) => {
          console.error('Error loading municipios:', error);
        }
      });
    }
  }

  setFilter(filter: string) {
    this.activeFilter = filter;
    
    // Limpiar filtros de ubicación cuando se selecciona un filtro rápido
    if (filter !== 'location') {
      this.clearLocationFilters(false);
    }
    
    this.filterChange.emit({
      type: 'quick',
      value: filter
    });
  }

  clearLocationFilters(emit: boolean = true) {
    this.selectedProvinciaId = null;
    this.selectedMunicipioId = null;
    this.municipios = [];
    
    if (emit) {
      this.emitLocationFilter();
    }
  }

  emitLocationFilter() {
    this.activeFilter = 'location';
    
    // Encontrar los datos completos de provincia y municipio
    const provinciaData = this.selectedProvinciaId 
      ? this.provincias.find(p => p.ID === this.selectedProvinciaId)
      : null;
    
    const municipioData = this.selectedMunicipioId 
      ? this.municipios.find(m => m.ID === this.selectedMunicipioId)
      : null;
    
    const filterData = {
      type: 'location',
      provinciaId: this.selectedProvinciaId,
      municipioId: this.selectedMunicipioId,
      provinciaData: provinciaData,
      municipioData: municipioData
    };
    
    console.log('📤 Sidebar emitiendo filtro de ubicación:', filterData);
    
    this.filterChange.emit(filterData);
  }

  private updateLastUpdate() {
    // Actualizar cada minuto
    setInterval(() => {
      this.lastUpdate = new Date();
    }, 60000);
  }
}
