# 🔄 Sistema de Sincronización de Base de Datos

Este sistema permite mantener sincronizadas dos bases de datos SQLite entre el servidor principal y el servidor de scraping, optimizando el rendimiento mediante transferencias delta (solo datos nuevos o modificados).

## 📋 Características

- **Sincronización Delta**: Solo transfiere datos nuevos o modificados
- **Sincronización Automática**: Ejecuta sincronización periódica automáticamente
- **Sincronización Manual**: Permite ejecutar sincronización bajo demanda
- **WebSocket en Tiempo Real**: Notificaciones en vivo del estado de sincronización
- **API REST Completa**: Endpoints para todas las operaciones de sincronización
- **Verificación de Integridad**: Checksums para validar consistencia de datos
- **Manejo de Errores**: Reintentos automáticos y manejo robusto de errores

## 🏗️ Arquitectura

### Componentes Principales

1. **SyncService** (`db/syncService.js`): Lógica de base de datos para sincronización
2. **SyncManager** (`utils/syncManager.js`): Gestor de sincronización automática
3. **Sync Routes** (`routes/sync.js`): API REST para sincronización
4. **WebSocket Integration**: Notificaciones en tiempo real

### Esquema de Base de Datos

El sistema sincroniza tres tablas principales:
- **Jobs**: Trabajos scrapeados
- **Professions**: Profesiones disponibles
- **ScrapedLinks**: Enlaces procesados durante el scraping

## 🚀 Configuración

### Variables de Entorno

```env
# URL del servidor principal
MAIN_SERVER_URL=http://localhost:4000

# Intervalo de sincronización en milisegundos (30 segundos por defecto)
SYNC_INTERVAL_MS=30000
```

### Inicialización

El sistema se inicializa automáticamente al importar el `syncManager`:

```javascript
import syncManager, { startAutoSync } from './utils/syncManager.js';

// Iniciar sincronización automática
startAutoSync('http://localhost:4000');
```

## 📡 API Endpoints

### Estadísticas y Estado

- `GET /api/sync/stats` - Obtener estadísticas de la base de datos
- `GET /api/sync/status` - Obtener estado de sincronización

### Sincronización de Datos

- `GET /api/sync/delta?since=<timestamp>` - Obtener datos delta desde una fecha
- `POST /api/sync/receive` - Recibir e insertar datos de sincronización
- `POST /api/sync/push` - Enviar datos al servidor principal

### Control de Sincronización

- `POST /api/sync/start` - Iniciar sincronización automática
- `POST /api/sync/stop` - Detener sincronización automática
- `POST /api/sync/manual` - Ejecutar sincronización manual
- `POST /api/sync/config` - Configurar parámetros de sincronización

### Utilidades

- `GET /api/sync/checksum/:table` - Generar checksum para verificar integridad
- `POST /api/sync/full` - Sincronización completa bidireccional
- `DELETE /api/sync/cleanup` - Limpiar datos antiguos

## 🔌 WebSocket Events

### Eventos del Cliente al Servidor

```javascript
// Sincronización manual
ws.send(JSON.stringify({ type: 'sync_manual' }));

// Obtener estado
ws.send(JSON.stringify({ type: 'sync_status' }));

// Configurar sincronización
ws.send(JSON.stringify({
  type: 'sync_config',
  mainServerUrl: 'http://localhost:4000',
  intervalMs: 30000
}));
```

### Eventos del Servidor al Cliente

```javascript
// Estado de sincronización
{
  type: 'sync_status',
  event: 'sync_started|sync_completed|sync_error',
  data: { ... },
  timestamp: '2025-01-01T00:00:00.000Z'
}

// Respuestas
{
  type: 'sync_response|sync_status_response|sync_config_response',
  message: 'Mensaje de respuesta',
  data: { ... }
}
```

## 💻 Uso Programático

### Servidor de Scraping

```javascript
import { startAutoSync, stopAutoSync, manualSync } from './utils/syncManager.js';

// Iniciar sincronización automática
startAutoSync('http://localhost:4000');

// Sincronización manual
await manualSync();

// Detener sincronización
stopAutoSync();
```

### Servidor Principal

```javascript
// Recibir datos del servidor de scraping
app.post('/api/sync/receive', async (req, res) => {
  const syncData = req.body;
  const result = await insertSyncData(syncData);
  res.json({ success: true, data: result });
});

// Enviar datos al servidor de scraping
const response = await fetch('http://localhost:3000/api/sync/receive', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(deltaData)
});
```

## 🔄 Flujo de Sincronización

### Sincronización Automática

1. **Inicio**: El `SyncManager` se inicia con la URL del servidor principal
2. **Intervalo**: Cada 30 segundos (configurable) ejecuta sincronización
3. **Push**: Envía datos nuevos al servidor principal
4. **Pull**: Obtiene datos nuevos del servidor principal
5. **Notificación**: Transmite estado via WebSocket

### Sincronización Delta

1. **Timestamp**: Usa `lastSyncTime` para determinar datos nuevos
2. **Query**: Consulta datos con `createdAt > lastSyncTime`
3. **Transfer**: Transfiere solo datos nuevos/modificados
4. **Upsert**: Usa `upsert` para evitar duplicados
5. **Update**: Actualiza `lastSyncTime`

## 🛠️ Ejemplos de Uso

### Configurar Sincronización via API

```bash
# Iniciar sincronización automática
curl -X POST http://localhost:3000/api/sync/start \
  -H "Content-Type: application/json" \
  -d '{"mainServerUrl": "http://localhost:4000"}'

# Obtener estado
curl -X GET http://localhost:3000/api/sync/status

# Sincronización manual
curl -X POST http://localhost:3000/api/sync/manual
```

### Configurar Sincronización via WebSocket

```javascript
const ws = new WebSocket('ws://localhost:3000');

// Configurar sincronización
ws.send(JSON.stringify({
  type: 'sync_config',
  mainServerUrl: 'http://localhost:4000',
  intervalMs: 30000
}));

// Escuchar eventos de sincronización
ws.onmessage = (event) => {
  const message = JSON.parse(event.data);
  if (message.type === 'sync_status') {
    console.log('Sync event:', message.event, message.data);
  }
};
```

## 🔧 Configuración Avanzada

### Personalizar Intervalo de Sincronización

```javascript
import { setSyncConfig } from './utils/syncManager.js';

// Cambiar a 1 minuto
setSyncConfig(null, 60000);
```

### Manejo de Errores

El sistema incluye:
- **Reintentos**: 3 intentos con delay de 5 segundos
- **Timeout**: 10 segundos por request
- **Logging**: Errores detallados en consola
- **WebSocket**: Notificaciones de errores en tiempo real

### Verificación de Integridad

```bash
# Generar checksum para verificar integridad
curl -X GET "http://localhost:3000/api/sync/checksum/jobs"
curl -X GET "http://localhost:3000/api/sync/checksum/professions"
curl -X GET "http://localhost:3000/api/sync/checksum/scrapedLinks"
```

## 📊 Monitoreo

### Métricas Disponibles

- **Conteo de registros** por tabla
- **Última actualización** por tabla
- **Estado de sincronización** (activa/inactiva)
- **Tiempo de última sincronización**
- **Próxima sincronización** (tiempo restante)

### Logs

El sistema genera logs detallados:
- ✅ Sincronización exitosa
- ❌ Errores de sincronización
- 📤 Datos enviados
- 📥 Datos recibidos
- 🔄 Estado de sincronización

## 🚨 Consideraciones Importantes

1. **Conectividad**: Ambos servidores deben estar accesibles entre sí
2. **Esquema**: Las bases de datos deben tener el mismo esquema
3. **Timestamps**: Importante mantener sincronización de tiempo entre servidores
4. **Recursos**: La sincronización consume ancho de banda y CPU
5. **Consistencia**: En caso de conflictos, el último timestamp gana

## 🔒 Seguridad

- **Validación**: Todos los datos se validan antes de insertar
- **Sanitización**: URLs y parámetros se sanitizan
- **Rate Limiting**: Considerar implementar rate limiting en producción
- **HTTPS**: Usar HTTPS en producción para encriptar transferencias