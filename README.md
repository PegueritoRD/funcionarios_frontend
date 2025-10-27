# Frontend - Sistema de Consulta de Funcionarios

Aplicación Angular para consultar funcionarios por provincia y municipio con una interfaz moderna y responsiva.

## Características

- **Angular 17** con TypeScript
- **Bootstrap 5** para estilos responsivos
- **Font Awesome** para iconos
- **Interfaz moderna** similar al diseño de referencia
- **Filtros dinámicos** por provincia y municipio
- **Tarjetas de funcionarios** con foto, nombre, cargo y ubicación
- **Responsive design** para móviles y tablets

## Instalación

1. Instalar dependencias:
```bash
npm install
```

2. Instalar Angular CLI globalmente (si no lo tienes):
```bash
npm install -g @angular/cli
```

## Uso

### Desarrollo
```bash
ng serve
```
La aplicación estará disponible en `http://localhost:4200`

### Producción
```bash
ng build --prod
```

## Estructura del Proyecto

```
Frontend/
├── src/
│   ├── app/
│   │   ├── components/
│   │   │   └── funcionarios-list/     # Componente principal
│   │   ├── models/
│   │   │   └── provincia.model.ts     # Interfaces TypeScript
│   │   ├── services/
│   │   │   └── api.service.ts         # Servicio para API
│   │   ├── app.component.*            # Componente raíz
│   │   └── app.module.ts              # Módulo principal
│   ├── assets/
│   │   └── images/                    # Imágenes de funcionarios
│   ├── styles.scss                    # Estilos globales
│   └── index.html                     # HTML principal
├── angular.json                       # Configuración Angular
├── package.json
└── README.md
```

## Funcionalidades

### Filtros de Búsqueda
- **Dropdown de Provincias**: Selecciona una provincia para filtrar
- **Dropdown de Municipios**: Se carga dinámicamente según la provincia seleccionada
- **Botón Limpiar**: Resetea todos los filtros

### Visualización de Funcionarios
- **Tarjetas responsivas** con diseño similar a la imagen de referencia
- **Foto del funcionario** con imagen por defecto si no está disponible
- **Información completa**: Nombre, cargo, provincia y municipio
- **Diseño tipo grid** que se adapta a diferentes tamaños de pantalla

### Estados de la Aplicación
- **Loading**: Spinner mientras cargan los datos
- **Error**: Mensajes de error amigables
- **Sin resultados**: Mensaje cuando no hay funcionarios que coincidan con los filtros

## Configuración de la API

El frontend está configurado para conectarse al backend en `http://localhost:3000/api`. 

Si necesitas cambiar esta URL, edita el archivo `src/app/services/api.service.ts`:

```typescript
private baseUrl = 'http://tu-servidor:puerto/api';
```

## Imágenes de Funcionarios

Coloca las imágenes de los funcionarios en `src/assets/images/` con los nombres especificados en el backend:

- `mario-torres.jpg`
- `severina-gil.jpg`
- `santiago-riberon.jpg`
- `maria-catarna.jpg`
- `walfri-labur.jpg`
- `julio-rodriguez.jpg`
- `daniel-fontanillas.jpg`
- `ana-lopez.jpg`

## Tecnologías Utilizadas

- Angular 17
- TypeScript
- Bootstrap 5
- Font Awesome
- SCSS
- RxJS

## Responsive Design

La aplicación está optimizada para:
- **Desktop**: Grid de 4 columnas
- **Tablet**: Grid de 3 columnas  
- **Mobile**: Grid de 1-2 columnas

## Personalización

### Colores
Los colores principales se pueden cambiar en `src/styles.scss`:
```scss
$primary-color: #2c5aa0;
$secondary-color: #1e3a5f;
```

### Estilos de Tarjetas
Los estilos de las tarjetas de funcionarios se encuentran en:
`src/app/components/funcionarios-list/funcionarios-list.component.scss`
