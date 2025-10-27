export interface Usuario {
  ID: number;
  nombre: string;
  apellido: string;
  email: string;
  IDProvincia?: number;
  provincia?: {
    ID: number;
    Descripcion: string;
  };
  estatus: string;
  rol: 'admin' | 'provincial';
  fechaCreacion: Date;
  ultimoLogin?: Date;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  nombre: string;
  apellido: string;
  email: string;
  password: string;
  IDProvincia?: number;
  rol?: 'admin' | 'provincial';
}

export interface AuthResponse {
  message: string;
  token: string;
  usuario: Usuario;
}

export interface RegisterResponse {
  message: string;
  usuario: Usuario;
}
