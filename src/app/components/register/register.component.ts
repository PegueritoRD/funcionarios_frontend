import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ApiService } from '../../services/api.service';
import { RegisterRequest } from '../../models/auth.model';
import { Provincia } from '../../models/provincia.model';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.scss']
})
export class RegisterComponent implements OnInit {
  registerData: RegisterRequest = {
    nombre: '',
    apellido: '',
    email: '',
    password: '',
    IDProvincia: 0,
    rol: 'provincial'
  };

  confirmPassword = '';
  provincias: Provincia[] = [];
  loading = false;
  loadingProvincias = false;
  error: string | null = null;
  showPassword = false;
  showConfirmPassword = false;

  constructor(
    private authService: AuthService,
    private apiService: ApiService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Si ya está autenticado, redirigir al dashboard
    if (this.authService.isAuthenticated()) {
      this.router.navigate(['/dashboard']);
      return;
    }

    this.loadProvincias();
  }

  loadProvincias(): void {
    this.loadingProvincias = true;
    console.log('🏛️ Cargando provincias para registro...');

    this.apiService.getProvincias().subscribe({
      next: (provincias) => {
        this.provincias = provincias;
        console.log('✅ Provincias cargadas:', provincias.length);
        this.loadingProvincias = false;
      },
      error: (error) => {
        console.error('❌ Error cargando provincias:', error);
        this.error = 'Error cargando provincias. Intente nuevamente.';
        this.loadingProvincias = false;
      }
    });
  }

  onSubmit(): void {
    if (!this.isFormValid()) {
      return;
    }

    this.loading = true;
    this.error = null;

    console.log('📝 Registrando usuario:', this.registerData.email);

    this.authService.register(this.registerData).subscribe({
      next: (response) => {
        console.log('✅ Registro exitoso:', response.message);
        // Redirigir al login con mensaje de éxito
        this.router.navigate(['/login'], { 
          queryParams: { registered: 'true' } 
        });
      },
      error: (error) => {
        console.error('❌ Error en registro:', error);
        this.error = error.error?.message || 'Error al registrar usuario';
        this.loading = false;
      },
      complete: () => {
        this.loading = false;
      }
    });
  }

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  toggleConfirmPasswordVisibility(): void {
    this.showConfirmPassword = !this.showConfirmPassword;
  }

  private isFormValid(): boolean {
    // Validar campos requeridos
    if (!this.registerData.nombre.trim()) {
      this.error = 'El nombre es requerido';
      return false;
    }

    if (!this.registerData.apellido.trim()) {
      this.error = 'El apellido es requerido';
      return false;
    }

    if (!this.registerData.email.trim()) {
      this.error = 'El email es requerido';
      return false;
    }

    if (!this.isValidEmail(this.registerData.email)) {
      this.error = 'El email no es válido';
      return false;
    }

    if (!this.registerData.password) {
      this.error = 'La contraseña es requerida';
      return false;
    }

    if (this.registerData.password.length < 6) {
      this.error = 'La contraseña debe tener al menos 6 caracteres';
      return false;
    }

    if (!this.hasValidPasswordFormat(this.registerData.password)) {
      this.error = 'La contraseña debe contener al menos una minúscula, una mayúscula y un número';
      return false;
    }

    if (this.registerData.password !== this.confirmPassword) {
      this.error = 'Las contraseñas no coinciden';
      return false;
    }

    if (this.registerData.rol === 'provincial' && (!this.registerData.IDProvincia || this.registerData.IDProvincia === 0)) {
      this.error = 'Los usuarios provinciales deben seleccionar una provincia';
      return false;
    }

    this.error = null;
    return true;
  }

  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  private hasValidPasswordFormat(password: string): boolean {
    const hasLower = /[a-z]/.test(password);
    const hasUpper = /[A-Z]/.test(password);
    const hasNumber = /\d/.test(password);
    return hasLower && hasUpper && hasNumber;
  }

  goToLogin(): void {
    this.router.navigate(['/login']);
  }

  onLogoError(event: any): void {
    console.warn('Logo no encontrado, ocultando elemento');
    event.target.style.display = 'none';
  }
}
