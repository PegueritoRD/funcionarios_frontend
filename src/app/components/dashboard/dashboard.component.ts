import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { FuncionariosListComponent } from '../funcionarios-list/funcionarios-list.component';
import { DashboardService } from '../../services/dashboard.service';
import { AuthService } from '../../services/auth.service';
import { Usuario } from '../../models/auth.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, SidebarComponent, FuncionariosListComponent],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent implements OnInit {
  totalFuncionarios: number = 0;
  totalProvincias: number = 0;
  totalMunicipios: number = 0;
  totalConsultas: number = 0;
  currentFilter: string = 'all';
  locationFilter: any = null;
  selectedProvinciaData: any = null;
  selectedMunicipioData: any = null;
  
  // Usuario autenticado
  currentUser: Usuario | null = null;
  isAuthenticated = false;

  constructor(
    private dashboardService: DashboardService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit() {
    console.log('🚀 Inicializando Dashboard Component...');
    this.checkAuthentication();
    
    // Cargar datos inmediatamente si hay token
    const token = localStorage.getItem('token');
    if (token) {
      console.log('🎫 Token encontrado, cargando datos inmediatamente...');
      this.loadDashboardData();
    }
    
    // Intentar cargar datos múltiples veces para asegurar que funcione
    setTimeout(() => this.tryLoadData(), 2000);
    setTimeout(() => this.tryLoadData(), 5000);
  }
  
  private tryLoadData() {
    const token = localStorage.getItem('token');
    if (token && this.totalFuncionarios === 0) {
      console.log('🔄 Reintentando cargar datos del dashboard...');
      this.loadDashboardData();
    }
  }

  checkAuthentication() {
    console.log('🔍 Verificando autenticación...');
    this.isAuthenticated = this.authService.isAuthenticated();
    console.log('🔐 Estado de autenticación:', this.isAuthenticated);
    
    // Verificar token en localStorage
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    console.log('🎫 Token en localStorage:', token ? 'Existe' : 'No existe');
    console.log('👤 Usuario en localStorage:', user ? 'Existe' : 'No existe');
    
    if (this.isAuthenticated) {
      this.authService.currentUser$.subscribe(user => {
        this.currentUser = user;
        console.log('👤 Usuario del observable:', user?.email, 'Provincia:', user?.IDProvincia);
        
        // Cargar datos solo después de que el usuario esté autenticado
        if (user) {
          console.log('📊 Cargando datos del dashboard...');
          this.loadDashboardData();
        } else {
          console.log('⚠️ Usuario es null, intentando cargar desde localStorage...');
          // Forzar carga desde localStorage
          setTimeout(() => {
            if (this.authService.isAuthenticated()) {
              this.loadDashboardData();
            }
          }, 1000);
        }
      });
    } else {
      // Si no está autenticado, redirigir al login
      console.log('🚫 Usuario no autenticado, redirigiendo al login');
      this.router.navigate(['/login']);
    }
  }

  logout() {
    console.log('🚪 Cerrando sesión desde dashboard');
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  loadDashboardData() {
    console.log('📊 Cargando datos reales del dashboard...');
    
    // Verificar autenticación antes de hacer la petición
    if (!this.authService.isAuthenticated()) {
      console.log('🚫 No autenticado, no se pueden cargar estadísticas');
      return;
    }
    
    const token = this.authService.getToken();
    console.log('🎫 Token disponible:', token ? 'Sí' : 'No');
    
    this.dashboardService.getDashboardStats().subscribe({
      next: (stats) => {
        console.log('✅ Estadísticas recibidas:', stats);
        this.totalFuncionarios = stats.totalFuncionarios;
        this.totalProvincias = stats.totalProvincias;
        this.totalMunicipios = stats.totalMunicipios;
        this.totalConsultas = stats.totalConsultas || 0;
        
        console.log('📊 Datos actualizados en el componente:');
        console.log('- Funcionarios:', this.totalFuncionarios);
        console.log('- Provincias:', this.totalProvincias);
        console.log('- Municipios:', this.totalMunicipios);
        console.log('- Consultas:', this.totalConsultas);
      },
      error: (error) => {
        console.error('❌ Error loading dashboard data:', error);
        console.error('Status:', error.status);
        console.error('Message:', error.message);
        
        if (error.status === 401) {
          console.log('🔄 Error 401 - Intentando reautenticar...');
          this.authService.logout();
          this.router.navigate(['/login']);
        }
      }
    });
  }

  onFilterChange(filterData: any) {
    console.log('📥 Dashboard recibió cambio de filtro:', filterData);
    
    if (filterData.type === 'quick') {
      this.currentFilter = filterData.value;
      this.locationFilter = null; // Limpiar filtros de ubicación
      this.selectedProvinciaData = null;
      this.selectedMunicipioData = null;
      console.log('✅ Filtro rápido aplicado:', filterData.value);
      
      // Recargar estadísticas generales
      this.loadDashboardData();
      
    } else if (filterData.type === 'location') {
      this.currentFilter = 'location';
      this.locationFilter = {
        provinciaId: filterData.provinciaId,
        municipioId: filterData.municipioId
      };
      this.selectedProvinciaData = filterData.provinciaData;
      this.selectedMunicipioData = filterData.municipioData;
      
      console.log('✅ Filtro de ubicación aplicado:', {
        provinciaData: this.selectedProvinciaData,
        municipioData: this.selectedMunicipioData,
        locationFilter: this.locationFilter
      });
      
      // Actualizar estadísticas según el filtro INMEDIATAMENTE
      this.updateStatsForLocation();
    }
  }

  updateStatsForLocation() {
    console.log('🔄 Actualizando estadísticas por ubicación...');
    console.log('📍 Filtro actual:', this.locationFilter);
    
    if (!this.authService.isAuthenticated()) {
      console.log('🚫 No autenticado, no se pueden actualizar estadísticas');
      return;
    }

    if (this.locationFilter?.municipioId) {
      // Si hay municipio seleccionado, obtener stats del municipio
      console.log('🏘️ Obteniendo stats por municipio:', this.locationFilter.municipioId);
      this.dashboardService.getStatsByMunicipio(this.locationFilter.municipioId).subscribe({
        next: (stats) => {
          console.log('✅ Stats recibidas por municipio:', stats);
          this.totalFuncionarios = stats.totalFuncionarios;
          this.totalMunicipios = stats.totalMunicipios || 1;
          this.totalProvincias = 1; // Solo una provincia cuando se filtra por municipio
          this.totalConsultas = stats.totalConsultas || 0;
          console.log('📊 Dashboard actualizado con stats de municipio');
        },
        error: (error) => {
          console.error('❌ Error loading municipio stats:', error);
        }
      });
    } else if (this.locationFilter?.provinciaId) {
      // Si solo hay provincia seleccionada, obtener stats de la provincia
      console.log('🏛️ Obteniendo stats por provincia:', this.locationFilter.provinciaId);
      this.dashboardService.getStatsByProvincia(this.locationFilter.provinciaId).subscribe({
        next: (stats) => {
          console.log('✅ Stats recibidas por provincia:', stats);
          this.totalFuncionarios = stats.totalFuncionarios;
          this.totalMunicipios = stats.totalMunicipios;
          this.totalProvincias = 1; // Solo una provincia cuando se filtra
          this.totalConsultas = stats.totalConsultas || 0;
          console.log('📊 Dashboard actualizado con stats de provincia');
          
          // Log detallado de los cambios
          console.log('🔢 Nuevos valores:');
          console.log('- Funcionarios:', this.totalFuncionarios);
          console.log('- Municipios:', this.totalMunicipios);
          console.log('- Provincias:', this.totalProvincias);
          console.log('- Consultas:', this.totalConsultas);
        },
        error: (error) => {
          console.error('❌ Error loading provincia stats:', error);
          if (error.status === 401) {
            console.log('🔄 Error 401 - Reautenticando...');
            this.authService.logout();
            this.router.navigate(['/login']);
          }
        }
      });
    } else {
      // Si no hay filtros específicos, cargar estadísticas generales
      console.log('🌍 No hay filtros específicos, cargando stats generales');
      this.loadDashboardData();
    }
  }
}
