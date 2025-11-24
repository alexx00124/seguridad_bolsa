# 🌐 API REST — ¿Qué hace y cómo se usa?

Estas rutas permiten consultar y buscar profesiones válidas desde SQLite.

## 1. `GET /api/professions`

**¿Qué hace?**  
Devuelve todas las profesiones registradas.

**¿Para qué sirve?**  
El frontend puede mostrar una lista de profesiones válidas.

**Ejemplo de respuesta:**

```json
{
  "professions": ["ingeniero", "diseñador gráfico", "desarrollador"]
}
```

## 2. `POST /api/professions/search`

**¿Qué hace?**
Busca profesiones que contengan el texto enviado.

**¿Para qué sirve?**
Autocompletar o filtrar profesiones en el frontend.

**Ejemplo de solicitud:**

```json
{
  "search": "dise"
}
```

**Ejemplo de respuesta:**

```json
{
  "results": ["diseñador gráfico", "diseñador UX"]
}
```

## 3. `POST /api/professions`

**¿Qué hace?**
Crea una nueva profesión en la base de datos.

**¿Para qué sirve?**
Permite al administrador agregar nuevas profesiones disponibles para scraping o visualización.

**Ejemplo de solicitud:**

```json
{
  "name": "arquitecto"
}
```

**Ejemplo de respuesta:**

```json
{
  "created": {
    "id": 17,
    "name": "arquitecto"
  }
}
```

## 4. `POST DELETE /api/professions/:name`

**¿Qué hace?**
Elimina una profesión específica por nombre.

**¿Para qué sirve?**
Permite limpiar profesiones obsoletas o incorrectas del sistema.

**Ejemplo de solicitud:**

```json
DELETE /api/professions/arquitecto
```

**Ejemplo de respuesta:**

```json
{
  "deleted": {
    "id": 17,
    "name": "arquitecto"
  }
}
```

## 5. `DELETE /api/scraped-links`

**¿Qué hace?**
Elimina todos los registros de links obtenidos por scraping.

**¿Para qué sirve?**
Permite reiniciar el proceso de scraping desde cero o limpiar datos corruptos.

**Ejemplo de respuesta:**

```json
{
  "cleared": 128
}
```

## 6. `GET /api/jobs/:profession`

**¿Qué hace?**
Devuelve todos los trabajos registrados en la colección correspondiente a la profesión indicada.

**¿Para qué sirve?**
Permite al frontend mostrar todos los trabajos disponibles para una profesión específica.

**Ejemplo de solicitud:**

```json
GET /api/jobs/ingeniero_de_sistemas
```

**Ejemplo de respuesta:**

```json
{
  "jobs": [
    {
      "_id": "68b0998480a7fb98fb8cb0e7",
      "title": "Desktop Support Analyst I - Bogotá",
      "company": "Teleperformance Colombia",
      "location": "Bogota D.C., Distrito Capital",
      "url": "https://colombia.trabajos.com/bolsa-empleo/1196394211/desktop-support-analyst-i-bogota/",
      "source": "colombiatrabajos",
      "queryUsed": "ingeniero de sistemas",
      "createdAt": "2025-09-06T14:41:40.450Z"
    }
  ]
}
```

## 7. `DELETE /api/jobs/:profession/:id`

**¿Qué hace?**
Elimina un trabajo específico por su ID dentro de la colección de una profesión.

**¿Para qué sirve?**
Permite al administrador eliminar trabajos duplicados, irrelevantes o incorrectos.

**Ejemplo de solicitud:**

```json
DELETE /api/jobs/ingeniero_de_sistemas/68b0998480a7fb98fb8cb0e7
```

**Ejemplo de respuesta:**

```json
{
  "deleted": true
}
```

## 8. `WebSocket job_data`

**¿Qué hace?**
Emite trabajos en tiempo real mientras se ejecuta el scraping para una profesión específica.

**¿Para qué sirve?**
Permite al frontend mostrar los trabajos que se van agregando en vivo, sin necesidad de hacer polling ni usar rutas HTTP.

**¿Cómo se activa?**
El cliente debe enviar un mensaje WebSocket con el tipo scraping y el campo query indicando la profesión deseada.

**Ejemplo de solicitud:**

```json
{
  "type": "scraping",
  "query": "ingeniero de sistemas"
}
```

**Ejemplo de respuesta:**

```json
{
  "type": "job_data",
  "data": {
    "title": "Frontend Developer",
    "company": "Globant",
    "location": "Remoto",
    "source": "elempleo",
    "queryUsed": "ingeniero de sistemas",
    "id": "68b0998480a7fb98fb8cb0e9"
  }
}
```

---

# 🔌 WebSocket — ¿Cómo funciona y qué mensajes maneja?

El WebSocket permite comunicación en tiempo real entre el cliente y el servidor. Se usa para iniciar scraping, recibir resultados, validar profesiones, etc.

## 🔄 Flujo general

1. El cliente se conecta al WebSocket.
2. Envía un mensaje con tipo `scraping` y una profesión.
3. El servidor valida la profesión.
4. Si es válida, lanza workers para hacer scraping.
5. Los resultados se envían al cliente en tiempo real.

---

## 📤 Mensajes del cliente → servidor

### `scraping`

Inicia el scraping si la profesión es válida.

```json
{
  "type": "scraping",
  "query": "diseñador gráfico",
  "loadMore": false
}
```

### `get_collections`

Pide las colecciones existentes en SQLite.

```json
{
  "type": "get_collections"
}
```

---

## 📥 Mensajes del servidor → cliente

### `scraping_started`

Confirma que el scraping comenzó.

```json
{
  "type": "scraping_started",
  "message": "Scraping iniciado en fuentes habilitadas"
}
```

### `job_data`

Envía un resultado encontrado por los workers.

```json
{
  "type": "job_data",
  "data": {
    "title": "Diseñador UX",
    "company": "Creativa Studio",
    "location": "Bogotá",
    "url": "https://empleos.com/diseñador-ux"
  }
}
```

### `job_inserted`

Confirma que el trabajo fue guardado en SQLite.

```json
{
  "type": "job_inserted",
  "data": {
    "title": "Diseñador UX",
    "company": "Creativa Studio",
    "location": "Bogotá",
    "source": "elempleo",
    "query": "diseñador gráfico",
    "id": "64f8c2e1a9b3f2a1d2e4a7c9"
  }
}
```

### `collections_list`

Devuelve las colecciones disponibles.

```json
{
  "type": "collections_list",
  "data": ["ingeniero_sistemas", "diseñador_grafico"]
}
```

### `error`

Comunica cualquier fallo.

```json
{
  "type": "error",
  "message": "La profesión 'astronauta' no está permitida según SQLite"
}
```

---

# 🧠 ¿Cómo se conecta todo?

- El servidor Express sirve las rutas REST.
- El WebSocket se monta sobre el mismo servidor HTTP.
- Cuando llega un mensaje `scraping`, se valida la profesión.
- Si es válida, se lanzan workers que hacen scraping en sitios como Computrabajo, ElEmpleo, etc.
- Cada resultado se guarda en SQLite y se envía al cliente por WebSocket.

---

# 📖 ¿Qué hace este proyecto?

Este microservicio realiza scraping de empleos en tiempo real, validando previamente que la profesión solicitada exista en SQLite.
Si es válida, se inicia el scraping y se envían los resultados al cliente vía WebSocket, además de almacenarlos en SQLite.

---

# 🧠 ¿Cómo funciona?

- **Validación previa:** se verifica que la profesión esté registrada en SQLite.
- **Scraping en tiempo real:** si es válida, se lanza el proceso de scraping en múltiples fuentes.
- **Persistencia:** cada resultado se guarda en SQLite.
- **API REST:** permite consultar y buscar profesiones disponibles.
- **Frontend de prueba:** el archivo `public/test.html` permite probar todo el flujo desde el navegador.

---

# 🛠️ Tecnologías utilizadas

- Node.js + Express
- WebSocket (`ws`)
- Prisma + SQLite
- SQLite
- Worker Threads
- HTML + JS (frontend de prueba)

---

# 📁 Estructura del proyecto

```
microservicio/
├── server.js                 # Punto de entrada principal
├── .env                      # Variables de entorno
├── package.json
├── prisma/
│   └── schema.prisma         # Definición del modelo SQLite
├── db/
│   ├── professionService.js  # Acceso a SQLite
│   └── jobService.js       # Acceso a SQLite
├── routes/
│   └── professions.js        # Rutas REST
├── ws/
│   ├── websocketServer.js    # Configuración del WebSocket
│   ├── messageHandler.js     # Lógica de mensajes
│   └── socketUtils.js        # Utilidades de envío
├── workers/
│   └── scraperWorker.js      # Worker de scraping
├── utils/
│   └── performance.js        # Métricas de rendimiento
├── public/
│   └── test.html             # Frontend de prueba
└── README.md                 # Documentación del proyecto
```

---

# 🧪 Ejecución

```bash
npm install
npx prisma generate
npm start
```

---

# 📌 Recomendaciones

- Mantén actualizada la lista de profesiones en SQLite.
- Usa `socketUtils.js` para enviar mensajes consistentes.
- Modulariza la lógica de scraping en workers para escalar fácilmente.
- Usa `PerformanceMetrics` para monitorear cuellos de botella.
