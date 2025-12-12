# Módulo Client - Jobs

## Descripción
Este submódulo se encarga de las interacciones con el cliente para la búsqueda y filtrado de ofertas de trabajo. Implementa una clase ClientController que actúa como intermediario entre los endpoints de la API y los servicios de scraping y base de datos.

## Archivos

### clientController.js
Contiene la lógica para interactuar con el cliente y gestionar las operaciones relacionadas con las ofertas de trabajo, como iniciar el scraping de ofertas o filtrar ofertas por diferentes criterios.

- **Propósito**: Recibir solicitudes del frontend, interactuar con el servicio de scraping para iniciar búsquedas de trabajos, y con la base de datos para obtener, filtrar y mostrar los trabajos scrapeados.
- **Características**: 
  - Manejo del estado de la conexión con el servidor de scraping
  - Búsqueda de profesiones
  - Proporciona estadísticas sobre los trabajos disponibles

### clientRoutes.js
Define las rutas para las operaciones del cliente relacionadas con las ofertas de trabajo, incluyendo endpoints para profesiones, trabajos y scraping en tiempo real.

- **Endpoints disponibles**:
  - `GET /professions`: Obtener lista de profesiones disponibles
  - `POST /professions/search`: Búsqueda simple de profesiones para autocompletado
  - `GET /professions/filter`: Filtrado de profesiones con estadísticas
  - `GET /`: Obtener lista de trabajos con filtros completos
  - `GET /stats`: Obtener estadísticas de trabajos
  - `GET /connection-status`: Obtener estado de conexión
  - `POST /scraping/start`: Iniciar proceso de scraping

### index.js
Exporta las rutas del cliente como un módulo predeterminado.

- **Propósito**: Centralizar las exportaciones del módulo client

## Funcionalidades

1. **Gestión de scraping**: Iniciar procesos de scraping para profesiones específicas
2. **Filtrado de trabajos**: Búsqueda y filtrado avanzado de ofertas laborales
3. **Estadísticas**: Obtención de métricas sobre las ofertas disponibles
4. **Conexión**: Monitoreo del estado de la conexión con el servidor de scraping