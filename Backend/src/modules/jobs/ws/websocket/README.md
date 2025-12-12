# Módulo WebSocket - Jobs

## Descripción
Este submódulo implementa el servicio de scraping que se comunica con el servidor de scraping mediante WebSocket. Gestiona la conexión, el manejo de mensajes y la sincronización de datos con el servidor externo.

## Archivos

### scrapingController.js
Contiene la lógica para gestionar las operaciones de scraping mediante WebSocket.

- **Propósito**:
  - Iniciar scraping para una profesión específica
  - Sincronizar trabajos desde el servidor de scraping
  - Validar profesiones disponibles
  - Obtener lista de profesiones disponibles
  - Cerrar conexiones al destruir el controlador
- **Características**:
  - Configuración de manejadores de eventos
  - Comunicación con el servicio de scraping
  - Validación de profesiones

### scrapingRoutes.js
Define las rutas para las operaciones de scraping mediante WebSocket.

- **Endpoints disponibles**:
  - `POST /iniciar`: Iniciar scraping de ofertas
  - `POST /sincronizar`: Sincronizar trabajos
  - `GET /validar/:profesion`: Validar una profesión específica
  - `GET /profesiones`: Obtener las profesiones disponibles

### scrapingService.js
Implementa el servicio de scraping que se comunica con el servidor de scraping mediante WebSocket.

- **Propósito**:
  - Gestionar la conexión WebSocket con el servidor externo
  - Manejar mensajes recibidos del servidor
  - Procesar trabajos individuales en tiempo real
  - Sincronizar datos con el servidor
  - Establecer callbacks para eventos
- **Características**:
  - Conexión persistente con el servidor de scraping
  - Manejo de diferentes tipos de mensajes (sincronización, trabajos nuevos, errores, etc.)
  - Sistema de callbacks para eventos
  - Gestión de estado de conexión y sincronización
  - Recuperación automática de desconexiones

### scrapingServiceSingleton.js
Implementa el patrón Singleton para el servicio de scraping, asegurando que solo haya una instancia del servicio en toda la aplicación.

- **Propósito**: Garantizar que solo exista una instancia del servicio de scraping en toda la aplicación
- **Características**: 
  - Prevención de múltiples conexiones al servidor de scraping
  - Reutilización de la instancia existente