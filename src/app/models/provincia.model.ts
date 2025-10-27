export interface Provincia {
  ID: number;
  Descripcion: string;
  IDMunicipioCabecera?: number;
  Oficio?: string;
  Estatus?: string;
  ZONA?: string;
  RegID?: string;
  Region?: number;
}

export interface Municipio {
  ID: number;
  Descripcion: string;
  IDProvincia: number;
  IDMunicipioPadre?: number;
  Oficio?: number;
  Estatus?: string;
  DM?: string;
  IdUsuarioCreacion?: number;
  FechaCreacion?: Date;
  IdUsuarioModificacion?: number;
  FechaModificacion?: Date;
  RegID?: string;
  provincia?: Provincia;
}

export interface Funcionario {
  cargo: string;
  nombre: string;
  Cedula?: string;
  Telefono?: string;
  foto?: string;
  Municipio?: string;
  nombreCompleto?: string;
  fotoBase64?: string;
}
