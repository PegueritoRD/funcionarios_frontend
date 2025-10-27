import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Funcionario } from '../../models/provincia.model';

@Component({
  selector: 'app-funcionario-modal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './funcionario-modal.component.html',
  styleUrls: ['./funcionario-modal.component.scss']
})
export class FuncionarioModalComponent {
  @Input() funcionario: Funcionario | null = null;
  @Input() isVisible: boolean = false;
  @Input() provinciaName: string = '';
  @Input() municipioName: string = '';
  @Output() closeModal = new EventEmitter<void>();

  onCloseModal() {
    this.closeModal.emit();
  }

  onBackdropClick(event: Event) {
    if (event.target === event.currentTarget) {
      this.onCloseModal();
    }
  }

  getDefaultImage(): string {
    return 'assets/images/default-avatar.png';
  }

  onImageError(event: any) {
    event.target.src = this.getDefaultImage();
  }

  onFlagError(event: any) {
    // Si la bandera SVG no carga, ocultar el elemento
    event.target.style.display = 'none';
    console.warn('No se pudo cargar la bandera dominicana SVG');
  }

  formatPhone(phone: string | undefined): string {
    if (!phone) return 'No disponible';
    
    // Formatear teléfono dominicano (809-XXX-XXXX)
    const cleaned = phone.replace(/\D/g, '');
    if (cleaned.length === 10) {
      return `${cleaned.slice(0, 3)}-${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
    }
    return phone;
  }

  formatCedula(cedula: string | undefined): string {
    if (!cedula) return 'No disponible';
    
    // Formatear cédula dominicana (XXX-XXXXXXX-X)
    const cleaned = cedula.replace(/\D/g, '');
    if (cleaned.length === 11) {
      return `${cleaned.slice(0, 3)}-${cleaned.slice(3, 10)}-${cleaned.slice(10)}`;
    }
    return cedula;
  }
}
