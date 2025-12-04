# Módulo Sync - Jobs WebSocket

## Descripción
Este submódulo contiene la lógica para gestionar la sincronización de datos con el servidor de scraping. Proporciona funciones para obtener el estado de sincronización, forzar sincronizaciones manuales, limpiar caches y obtener estadísticas y logs del proceso de sincronización.

## Archivos

### syncController.js
Contiene la lógica para gestionar la sincronización de datos con el servidor de scraping.

- **Propósito**:
  - Obtener el estado de sincronización
  - Forzar sincronización manual
  - Obtener logs de sincronización
  - Limpiar cache de trabajos
  - Obtener estadísticas de sincronización
- **Características**:
  - Utiliza el servicio de scraping para obtener información de estado
  - Gestión de la conexión con el servidor de scraping
  - Recuento de trabajos en cache

### syncRoutes.js
Define las rutas para las operaciones de sincronización.

- **Endpoints disponibles**:
  - `GET /status`: Obtener estado de sincronización
  - `GET /stats`: Obtener estadísticas de sincronización
  - `POST /force`: Forzar sincronización manual
  - `GET /logs`: Obtener logs de sincronización
  - `POST /clear-cache`: Limpiar cache de trabajos

## Funcionalidades

1. **Seguimiento de estado**: Verificar el estado actual de la conexión y sincronización
2. **Sincronización manual**: Forzar el proceso de sincronización cuando sea necesario
3. **Gestión de logs**: Obtener información sobre eventos de sincronización
4. **Limpieza de cache**: Limpiar la cache de trabajos y reiniciar la conexión
5. **Estadísticas**: Obtener métricas sobre los datos sincronizados