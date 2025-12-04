# Módulo Routes - Jobs WebSocket

## Descripción
Este submódulo contiene controladores y rutas para las operaciones relacionadas con las ofertas de trabajo. Incluye endpoints para obtener todas las ofertas, filtrarlas por profesión, buscar trabajos y obtener estadísticas.

## Archivos

### jobsController.js
Contiene la lógica para gestionar las operaciones relacionadas con las ofertas de trabajo, como obtener todas las ofertas o filtrarlas por profesión.

- **Propósito**: 
  - Obtener todos los trabajos desde la base de datos local
  - Filtrar trabajos por profesión específica
  - Buscar trabajos según criterios
  - Obtener estadísticas de trabajos
- **Características**:
  - Utiliza el servicio de scraping para obtener datos del servidor externo
  - Interactúa con la base de datos para consultas de trabajos

### jobsRoutes.js
Define las rutas para las operaciones relacionadas con las ofertas de trabajo.

- **Endpoints disponibles**:
  - `GET /`: Obtener todos los trabajos (con opción de filtrar por profesión)
  - `GET /profession/:profession`: Obtener trabajos por profesión específica
  - `GET /stats`: Obtener estadísticas de trabajos
  - `GET /search`: Buscar trabajos con un criterio específico

## Funcionalidades

1. **Consulta de trabajos**: Obtener todos los trabajos disponibles o filtrados por profesión
2. **Búsqueda de trabajos**: Buscar trabajos según criterios específicos
3. **Estadísticas de trabajos**: Obtener métricas y estadísticas sobre las ofertas laborales
4. **Paginación**: Soporte para limitar y desplazar resultados en las consultas