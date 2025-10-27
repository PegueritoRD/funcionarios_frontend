import { Component, OnInit, OnChanges, SimpleChanges, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import { Provincia, Municipio, Funcionario } from '../../models/provincia.model';
import { Usuario } from '../../models/auth.model';
import { FuncionarioModalComponent } from '../funcionario-modal/funcionario-modal.component';

@Component({
  selector: 'app-funcionarios-list',
  standalone: true,
  imports: [CommonModule, FormsModule, FuncionarioModalComponent],
  templateUrl: './funcionarios-list.component.html',
  styleUrls: ['./funcionarios-list.component.scss']
})
export class FuncionariosListComponent implements OnInit, OnChanges {
  @Input() currentFilter: string = 'all';
  @Input() showTitle: boolean = false; // Para controlar si mostrar título
  @Input() locationFilter: any = null; // Para filtros de ubicación
  @Input() selectedProvinciaData: any = null; // Datos completos de la provincia seleccionada
  @Input() selectedMunicipioData: any = null; // Datos completos del municipio seleccionado
  
  provincias: Provincia[] = [];
  municipios: Municipio[] = [];
  funcionarios: Funcionario[] = [];
  
  selectedProvinciaId: number | null = null;
  selectedMunicipioId: number | null = null;
  selectedMunicipioCode: string | null = null;
  provinciaTitulo: string = '';
  
  loading = false;
  error: string | null = null;
  
  // Modal properties
  selectedFuncionario: Funcionario | null = null;
  isModalVisible = false;

  // Usuario autenticado
  currentUser: Usuario | null = null;
  isAuthenticated = false;

  constructor(
    private apiService: ApiService,
    private authService: AuthService
  ) { }

  ngOnInit(): void {
    console.log('Componente iniciado');
    this.checkAuthentication();
    this.loadProvincias();
    this.loadAllFuncionarios();
  }

  checkAuthentication() {
    this.isAuthenticated = this.authService.isAuthenticated();
    
    if (this.isAuthenticated) {
      this.authService.currentUser$.subscribe(user => {
        this.currentUser = user;
        console.log('👤 Usuario en funcionarios-list:', user?.email, 'Provincia:', user?.IDProvincia);
      });
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['currentFilter'] && !changes['currentFilter'].firstChange) {
      this.applyDashboardFilter(this.currentFilter);
    }
    
    if (changes['locationFilter'] && !changes['locationFilter'].firstChange) {
      this.applyLocationFilter(this.locationFilter);
    }
    
    // Detectar cambios en los datos de provincia y municipio
    if (changes['selectedProvinciaData'] || changes['selectedMunicipioData']) {
      // Forzar actualización del título
      console.log('🔄 Datos de ubicación actualizados en ngOnChanges:', {
        provincia: this.selectedProvinciaData,
        municipio: this.selectedMunicipioData,
        currentFilter: this.currentFilter
      });
      
      // Forzar actualización del componente
      setTimeout(() => {
        console.log('🔄 Timeout ejecutado para forzar actualización');
      }, 0);
    }
  }

  loadProvincias(): void {
    this.loading = true;
    console.log('🔄 Iniciando carga de provincias...');
    console.log('🌐 URL API:', 'http://localhost:3001/api/provincias');
    
    this.apiService.getProvincias().subscribe({
      next: (provincias) => {
        console.log('✅ Provincias recibidas del backend:', provincias);
        console.log('📊 Cantidad de provincias:', provincias.length);
        
        // Filtrar provincias según el usuario
        if (this.isAuthenticated && this.currentUser && !this.authService.isAdmin()) {
          // Usuario provincial: solo su provincia
          this.provincias = provincias.filter(p => p.ID === this.currentUser!.IDProvincia);
          console.log('🔒 Provincias filtradas para usuario provincial:', this.provincias.length);
        } else {
          // Admin o usuario no autenticado: todas las provincias
          this.provincias = provincias;
        }
        
        this.loading = false;
        
        if (this.provincias.length === 0) {
          console.warn('⚠️ No se encontraron provincias disponibles para el usuario');
        }
      },
      error: (error) => {
        this.error = 'Error al cargar provincias';
        this.loading = false;
        console.error('❌ Error completo al cargar provincias:', error);
        console.error('📋 Detalles del error:', {
          status: error.status,
          statusText: error.statusText,
          message: error.message,
          url: error.url
        });
      }
    });
  }

  loadAllFuncionarios(): void {
    this.loading = true;
    this.error = null; // Limpiar errores previos
    console.log('Cargando funcionarios...');
    
    // Para usuarios provinciales, no mostrar funcionarios hasta que seleccionen municipio
    if (this.isAuthenticated && this.currentUser && !this.authService.isAdmin()) {
      console.log('🔒 Usuario provincial: no mostrar funcionarios hasta seleccionar municipio');
      this.funcionarios = [];
      this.loading = false;
      this.error = 'Selecciona un municipio para ver los funcionarios de tu provincia';
      return;
    }
    
    // Para admins o usuarios no autenticados: mostrar todos
    this.apiService.getFuncionarios().subscribe({
      next: (funcionarios) => {
        console.log('Funcionarios cargados:', funcionarios);
        console.log('Primera foto:', funcionarios[0]?.fotoBase64 ? 'Tiene foto' : 'Sin foto');
        if (funcionarios[0]?.fotoBase64) {
          console.log('Tipo de foto:', typeof funcionarios[0].fotoBase64);
          console.log('Inicio de foto:', funcionarios[0].fotoBase64.substring(0, 50));
        }
        this.funcionarios = funcionarios;
        this.loading = false;
      },
      error: (error) => {
        this.error = 'Error al cargar funcionarios';
        this.funcionarios = [];
        this.loading = false;
        console.error('Error al cargar funcionarios:', error);
      }
    });
  }

  onProvinciaChange(): void {
    this.selectedMunicipioId = null;
    this.selectedMunicipioCode = null;
    this.error = null; // Limpiar errores previos
    
    // Actualizar el título de la provincia
    this.updateProvinciaTitulo();
    
    console.log('🏛️ Provincia cambiada a:', this.selectedProvinciaId);
    console.log('🏛️ Título actualizado a:', this.provinciaTitulo);
    
    if (this.selectedProvinciaId) {
      this.loadMunicipios();
      // No filtrar aún, esperar a que seleccione municipio
    } else {
      this.municipios = [];
      this.loadAllFuncionarios();
    }
  }

  onMunicipioChange(): void {
    console.log('🔄 onMunicipioChange ejecutado!');
    console.log('selectedMunicipioId:', this.selectedMunicipioId);
    
    // Encontrar el municipio seleccionado para obtener su IDMunicipioPadre
    if (this.selectedMunicipioId) {
      const municipioSeleccionado = this.municipios.find(m => m.ID === this.selectedMunicipioId);
      console.log('🏘️ Municipio encontrado:', municipioSeleccionado);
      
      // Usar el ID del municipio para filtrar funcionarios
      this.selectedMunicipioCode = municipioSeleccionado 
        ? municipioSeleccionado.ID.toString() 
        : null;
      
      console.log('🎯 ID del municipio para filtrar:', this.selectedMunicipioCode);
      
      if (!this.selectedMunicipioCode) {
        console.warn('⚠️ No se pudo obtener ID del municipio seleccionado');
      }
    } else {
      this.selectedMunicipioCode = null;
      console.log('❌ No hay municipio seleccionado');
    }
    
    console.log('🚀 Llamando a loadFuncionariosByFilters...');
    this.loadFuncionariosByFilters();
  }

  loadMunicipios(): void {
    if (this.selectedProvinciaId) {
      console.log('Cargando municipios para provincia:', this.selectedProvinciaId);
      this.apiService.getMunicipiosByProvincia(this.selectedProvinciaId).subscribe({
        next: (municipios) => {
          console.log('Municipios cargados:', municipios);
          this.municipios = municipios;
        },
        error: (error) => {
          this.error = 'Error al cargar municipios';
          console.error('Error al cargar municipios:', error);
        }
      });
    }
  }

  loadFuncionariosByFilters(): void {
    this.loading = true;
    console.log('🔍 === INICIANDO FILTRADO DE FUNCIONARIOS ===');
    console.log('🏛️ Provincia ID:', this.selectedProvinciaId);
    console.log('🏘️ Municipio Code:', this.selectedMunicipioCode);
    console.log('📊 Estado actual funcionarios:', this.funcionarios.length);
    
    // Validar acceso para usuarios provinciales
    if (this.isAuthenticated && this.currentUser && !this.authService.isAdmin()) {
      if (this.selectedProvinciaId !== this.currentUser.IDProvincia) {
        console.error('🚫 Usuario provincial intentando acceder a otra provincia');
        this.error = 'No tienes acceso a funcionarios de otras provincias';
        this.funcionarios = [];
        this.loading = false;
        return;
      }
    }
    
    if (this.selectedMunicipioCode) {
      // Filtrar por municipio usando el código como string
      this.apiService.getFuncionariosByMunicipio(this.selectedMunicipioCode).subscribe({
        next: (response: any) => {
          console.log('Respuesta del servidor:', response);
          
          if (response.success) {
            if (response.count === 0) {
              // No hay funcionarios en este municipio
              this.funcionarios = [];
              this.error = response.message;
              console.log(`⚠️ ${response.message}`);
            } else {
              // Hay funcionarios
              this.funcionarios = response.data;
              this.error = null;
              console.log(`✅ ${response.message}`);
            }
          } else {
            // Error del servidor
            this.funcionarios = [];
            this.error = response.message || 'Error al cargar funcionarios';
          }
          
          this.loading = false;
        },
        error: (error) => {
          this.error = 'Error al cargar funcionarios por municipio';
          this.funcionarios = [];
          this.loading = false;
          console.error('Error al filtrar funcionarios:', error);
        }
      });
    } else {
      // Cargar todos si no hay filtro de municipio
      this.loadAllFuncionarios();
    }
  }

  clearFilters(): void {
    this.selectedProvinciaId = null;
    this.selectedMunicipioId = null;
    this.selectedMunicipioCode = null;
    this.municipios = [];
    this.provinciaTitulo = ''; // Limpiar título
    this.loadAllFuncionarios();
  }

  getDefaultImage(): string {
    // Usar una imagen por defecto de un servicio externo o crear un avatar SVG
    return 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgdmlld0JveD0iMCAwIDEwMCAxMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxjaXJjbGUgY3g9IjUwIiBjeT0iNTAiIHI9IjUwIiBmaWxsPSIjNjM2NjcwIi8+CjxjaXJjbGUgY3g9IjUwIiBjeT0iMzciIHI9IjE1IiBmaWxsPSJ3aGl0ZSIvPgo8cGF0aCBkPSJNMjAgODBDMjAgNjguOTU0MyAyOC45NTQzIDYwIDQwIDYwSDYwQzcxLjA0NTcgNjAgODAgNjguOTU0MyA4MCA4MFY5MEgyMFY4MFoiIGZpbGw9IndoaXRlIi8+Cjwvc3ZnPgo=';
  }

  onImageError(event: any): void {
    event.target.src = this.getDefaultImage();
  }

  updateProvinciaTitulo(): void {
    if (this.selectedProvinciaId && this.provincias.length > 0) {
      const provincia = this.provincias.find(p => p.ID === this.selectedProvinciaId);
      this.provinciaTitulo = provincia ? provincia.Descripcion.toUpperCase() : '';
    } else {
      this.provinciaTitulo = '';
    }
  }

  getProvinciaSeleccionada(): string {
    return this.provinciaTitulo;
  }

  applyDashboardFilter(filter: string): void {
    console.log('Aplicando filtro del dashboard:', filter);
    
    switch (filter) {
      case 'all':
        this.clearFilters();
        break;
      case 'dajabon':
        // Seleccionar automáticamente Dajabón si existe
        const dajabon = this.provincias.find(p => 
          p.Descripcion.toLowerCase().includes('dajabón') || 
          p.Descripcion.toLowerCase().includes('dajabon')
        );
        if (dajabon) {
          this.selectedProvinciaId = dajabon.ID;
          this.onProvinciaChange();
        }
        break;
      case 'recent':
        // Mostrar todos por ahora (se puede implementar lógica de recientes)
        this.loadAllFuncionarios();
        break;
      default:
        this.loadAllFuncionarios();
    }
  }

  getTitleLabel(): string {
    switch (this.currentFilter) {
      case 'dajabon':
        return 'PROVINCIA';
      case 'recent':
        return 'FUNCIONARIOS';
      case 'location':
        // Usar los datos pasados desde el dashboard
        if (this.selectedMunicipioData) {
          return 'MUNICIPIO';
        } else if (this.selectedProvinciaData) {
          return 'PROVINCIA';
        }
        // Fallback: usar los IDs locales
        else if (this.selectedMunicipioId) {
          return 'MUNICIPIO';
        } else if (this.selectedProvinciaId) {
          return 'PROVINCIA';
        }
        return 'TODOS LOS';
      case 'all':
      default:
        return 'TODOS LOS';
    }
  }

  getTitleName(): string {
    console.log('🔍 getTitleName - Estado actual:', {
      currentFilter: this.currentFilter,
      selectedProvinciaData: this.selectedProvinciaData,
      selectedMunicipioData: this.selectedMunicipioData,
      selectedProvinciaId: this.selectedProvinciaId,
      selectedMunicipioId: this.selectedMunicipioId,
      provincias: this.provincias.length
    });

    switch (this.currentFilter) {
      case 'dajabon':
        return 'DAJABÓN';
      case 'recent':
        return 'RECIENTES';
      case 'location':
        // Usar los datos pasados desde el dashboard
        if (this.selectedMunicipioData) {
          console.log('✅ Usando selectedMunicipioData:', this.selectedMunicipioData.Descripcion);
          return this.selectedMunicipioData.Descripcion.toUpperCase();
        }
        else if (this.selectedProvinciaData) {
          console.log('✅ Usando selectedProvinciaData:', this.selectedProvinciaData.Descripcion);
          return this.selectedProvinciaData.Descripcion.toUpperCase();
        }
        // Fallback: buscar en los arrays locales
        else if (this.selectedMunicipioId && this.municipios.length > 0) {
          const municipio = this.municipios.find(m => m.ID === this.selectedMunicipioId);
          console.log('🔄 Fallback municipio:', municipio);
          return municipio ? municipio.Descripcion.toUpperCase() : 'UBICACIÓN';
        }
        else if (this.selectedProvinciaId && this.provincias.length > 0) {
          const provincia = this.provincias.find(p => p.ID === this.selectedProvinciaId);
          console.log('🔄 Fallback provincia:', provincia);
          return provincia ? provincia.Descripcion.toUpperCase() : 'UBICACIÓN';
        }
        console.log('❌ No se encontraron datos, usando UBICACIÓN');
        return 'UBICACIÓN';
      case 'all':
      default:
        return 'FUNCIONARIOS';
    }
  }

  applyLocationFilter(locationData: any) {
    console.log('🔄 applyLocationFilter llamado con:', locationData);
    
    if (!locationData) {
      this.selectedProvinciaId = null;
      this.selectedMunicipioId = null;
      this.selectedMunicipioCode = null;
      this.municipios = [];
      this.loadAllFuncionarios();
      return;
    }

    console.log('📍 Aplicando filtro de ubicación:', locationData);
    
    // Actualizar los IDs
    this.selectedProvinciaId = locationData.provinciaId;
    this.selectedMunicipioId = locationData.municipioId;
    
    // Si cambió la provincia, cargar sus municipios
    if (locationData.provinciaId && (!this.municipios.length || this.municipios[0]?.IDProvincia !== locationData.provinciaId)) {
      this.loadMunicipios();
    }
    
    // Actualizar el título de la provincia
    this.updateProvinciaTitulo();
    
    // Forzar detección de cambios para actualizar el título
    console.log('🔄 Forzando actualización del título...');
    
    if (locationData.municipioId) {
      // Filtrar por municipio específico
      this.selectedMunicipioCode = locationData.municipioId.toString();
      this.loadFuncionariosByFilters();
    } else if (locationData.provinciaId) {
      // Filtrar por provincia (todos los municipios de la provincia)
      this.loadFuncionariosByProvince(locationData.provinciaId);
    } else {
      // Sin filtros específicos, mostrar todos
      this.loadAllFuncionarios();
    }
  }

  loadFuncionariosByProvince(provinciaId: number) {
    this.loading = true;
    console.log('Cargando funcionarios por provincia:', provinciaId);
    
    // Aquí puedes implementar la lógica para cargar funcionarios por provincia
    // Por ahora, cargaremos todos los funcionarios
    this.loadAllFuncionarios();
  }

  getLocationText(): string {
    // Si hay municipio seleccionado, mostrar el municipio
    if (this.selectedMunicipioData) {
      return this.selectedMunicipioData.Descripcion;
    }
    // Si hay provincia seleccionada, mostrar la provincia
    else if (this.selectedProvinciaData) {
      return this.selectedProvinciaData.Descripcion;
    }
    // Fallback: usar los datos locales
    else if (this.selectedMunicipioId && this.municipios.length > 0) {
      const municipio = this.municipios.find(m => m.ID === this.selectedMunicipioId);
      return municipio ? municipio.Descripcion : 'Ubicación';
    }
    else if (this.selectedProvinciaId && this.provincias.length > 0) {
      const provincia = this.provincias.find(p => p.ID === this.selectedProvinciaId);
      return provincia ? provincia.Descripcion : 'Ubicación';
    }
    // Si no hay filtros específicos, mostrar "República Dominicana"
    else if (this.currentFilter === 'all') {
      return 'República Dominicana';
    }
    // Default
    return 'Ubicación';
  }

  // Método para debug - verificar estado actual
  debugCurrentState(): void {
    console.log('🔍 Estado actual del componente:', {
      currentFilter: this.currentFilter,
      selectedProvinciaData: this.selectedProvinciaData,
      selectedMunicipioData: this.selectedMunicipioData,
      selectedProvinciaId: this.selectedProvinciaId,
      selectedMunicipioId: this.selectedMunicipioId,
      provincias: this.provincias.length,
      municipios: this.municipios.length,
      titleLabel: this.getTitleLabel(),
      titleName: this.getTitleName(),
      locationText: this.getLocationText()
    });
  }

  // Modal methods
  openFuncionarioModal(funcionario: Funcionario): void {
    console.log('🔍 Abriendo modal para funcionario:', funcionario);
    this.selectedFuncionario = funcionario;
    this.isModalVisible = true;
    
    // Prevenir scroll del body
    document.body.style.overflow = 'hidden';
  }

  closeFuncionarioModal(): void {
    console.log('❌ Cerrando modal');
    this.selectedFuncionario = null;
    this.isModalVisible = false;
    
    // Restaurar scroll del body
    document.body.style.overflow = 'auto';
  }

  getProvinciaNameForModal(): string {
    if (this.selectedProvinciaData) {
      return this.selectedProvinciaData.Descripcion;
    } else if (this.selectedProvinciaId && this.provincias.length > 0) {
      const provincia = this.provincias.find(p => p.ID === this.selectedProvinciaId);
      return provincia ? provincia.Descripcion : '';
    }
    return '';
  }

  getMunicipioNameForModal(): string {
    if (this.selectedMunicipioData) {
      return this.selectedMunicipioData.Descripcion;
    } else if (this.selectedMunicipioId && this.municipios.length > 0) {
      const municipio = this.municipios.find(m => m.ID === this.selectedMunicipioId);
      return municipio ? municipio.Descripcion : '';
    }
    return '';
  }
}
