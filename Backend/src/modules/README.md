## Módulos - Backend

Este directorio contiene todos los módulos utilizados en el backend de la aplicación. Los módulos son conjuntos de funcionalidades relacionadas que permiten organizar y estructurar la lógica de la aplicación de forma modular. En esta documentación, se detallan las funcionalidades de cada archivo, su propósito y las líneas de código específicas que implementan dichas funcionalidades.

### Estructura de directorios:

```
modules/
├── ia/
│   └── curriculum-processor/
│       ├── controller.js
│       ├── routes.js
│       └── service.js
├── jobs/
│   ├── client/
│   │   ├── clientController.js
│   │   ├── clientRoutes.js
│   │   └── index.js
│   └── ws/
│       ├── database/
│       │   └── databaseService.js
│       ├── routes/
│       │   ├── jobsController.js
│       │   └── jobsRoutes.js
│       ├── sync/
│       │   ├── syncController.js
│       │   └── syncRoutes.js
│       └── websocket/
│           ├── scrapingController.js
│           ├── scrapingRoutes.js
│           ├── scrapingService.js
│           └── scrapingServiceSingleton.js
└── index.js
```

### Descripción de módulos:

#### 1. ia/curriculum-processor/
Este módulo se encarga del procesamiento de currículums en formato PDF mediante inteligencia artificial. Extrae la información del currículum y la estructura en un formato JSON para su posterior uso en la aplicación.

##### 1.1. controller.js
Este archivo contiene la lógica para procesar currículums en PDF. Verifica que el usuario tenga un currículum subido, lo obtiene desde Google Drive y lo envía al servicio de IA para su procesamiento.

- **Línea 1:** Importa la instancia de Prisma para interactuar con la base de datos.
- **Línea 2:** Importa el servicio de Google Drive para obtener archivos.
- **Línea 3:** Importa el servicio de procesamiento de currículums.
- **Línea 8:** Define la función para procesar el currículum en PDF.
- **Línea 9:** Inicia un bloque try-catch para manejar posibles errores.
- **Línea 11:** Busca el perfil del usuario en la base de datos.
- **Línea 16:** Verifica si hay un currículum PDF para procesar.
- **Línea 23:** Verifica si el currículum está almacenado como una URL externa.
- **Línea 31:** Obtiene el archivo PDF desde Google Drive.
- **Línea 34:** Convierte el stream a un buffer.
- **Línea 45:** Maneja errores al obtener el archivo de Google Drive.
- **Línea 58:** Verifica que el buffer no esté vacío.

##### 1.2. routes.js
Este archivo define las rutas para el procesamiento de currículums mediante inteligencia artificial, incluyendo la autenticación y la limitación de peticiones.

- **Línea 1:** Importa express para crear rutas.
- **Línea 2:** Importa express-rate-limit para limitar peticiones.
- **Línea 3:** Importa el middleware de autenticación.
- **Línea 4:** Importa el controlador de procesamiento de currículums.
- **Línea 6:** Crea un nuevo router de express.
- **Línea 9:** Define un limitador de peticiones específico para IA.
- **Línea 20:** Define la ruta para procesar un currículum PDF.
- **Línea 24:** Exporta el router.

##### 1.3. service.js
Este archivo implementa el servicio de IA para procesar currículums. Extrae el texto del PDF y lo envía a la API de OpenAI para su análisis y estructuración.

- **Línea 1:** Importa createRequire para poder usar require en módulos ES.
- **Línea 3:** Importa pdf-parse para extraer texto de PDFs.
- **Línea 8:** Define la clase CurriculumProcessorService.
- **Línea 9:** Constructor que inicializa la API key y la URL de la API de OpenAI.
- **Línea 18:** Define la función para extraer texto del PDF.
- **Línea 28:** Define la función para procesar el texto con IA.
- **Línea 42:** Crea el prompt para la API de OpenAI.

#### 2. jobs/
Este módulo se encarga de la gestión de ofertas de trabajo, incluyendo la obtención, filtrado y sincronización de ofertas desde diferentes fuentes.

##### 2.1. client/
Este submódulo se encarga de las interacciones con el cliente para la búsqueda y filtrado de ofertas de trabajo.

##### 2.1.1. clientController.js
Este archivo contiene la lógica para interactuar con el cliente y gestionar las operaciones relacionadas con las ofertas de trabajo, como iniciar el scraping de ofertas o filtrar ofertas por diferentes criterios.

- **Línea 1:** Define la clase ClientController.
- **Línea 2:** Constructor que inicializa el servicio de scraping.
- **Línea 6:** Configura los manejadores de eventos para notificar al frontend.
- **Línea 19:** Define la función para iniciar el scraping de ofertas para una profesión específica.

##### 2.1.2. clientRoutes.js
Este archivo define las rutas para las operaciones del cliente relacionadas con las ofertas de trabajo.

- **Línea 1:** Importa express para crear rutas.
- **Línea 2:** Importa las rutas del cliente.
- **Línea 4:** Crea un nuevo router de express.
- **Línea 7:** Define la ruta para obtener la lista de profesiones disponibles.
- **Línea 16:** Define la ruta para buscar profesiones.
- **Línea 24:** Define la ruta para filtrar profesiones.
- **Línea 41:** Define la ruta para obtener la lista de trabajos.
- **Línea 49:** Define la ruta para obtener estadísticas de trabajos.
- **Línea 56:** Define la ruta para obtener el estado de conexión.
- **Línea 62:** Exporta el router.

##### 2.1.3. index.js
Este archivo exporta las rutas del cliente como un módulo predeterminado.

- **Línea 1:** Importa las rutas del cliente.
- **Línea 3:** Exporta las rutas del cliente.
- **Línea 4:** Exporta las rutas del cliente como un módulo predeterminado.

##### 2.2. ws/
Este submódulo se encarga de la comunicación y sincronización de datos con el servidor de scraping mediante WebSocket.

##### 2.2.1. database/databaseService.js
Este archivo gestiona la base de datos SQLite utilizada para almacenar los datos de scraping.

- **Línea 1:** Importa sqlite3 para interactuar con la base de datos.
- **Línea 2:** Importa la función open de sqlite para abrir la base de datos.
- **Línea 3:** Importa la función path para manipular rutas de archivos.
- **Línea 4:** Importa la función fileURLToPath para manejar URLs de archivos.
- **Línea 6:** Define la constante __filename.
- **Línea 7:** Define la constante __dirname.
- **Línea 10:** Define la ruta de la base de datos.
- **Línea 13:** Variable para almacenar la conexión a la base de datos.
- **Línea 15:** Define la función para obtener la base de datos.
- **Línea 28:** Define la función para crear las tablas en la base de datos.
- **Línea 31:** Crea la tabla de enlaces scrapeados.
- **Línea 41:** Crea la tabla de profesiones.
- **Línea 47:** Crea la tabla de trabajos.

##### 2.2.2. routes/jobsController.js
Este archivo contiene la lógica para gestionar las operaciones relacionadas con las ofertas de trabajo, como obtener todas las ofertas o filtrarlas por profesión.

- **Línea 1:** Define la clase JobsController.
- **Línea 2:** Constructor que inicializa el servicio de scraping.
- **Línea 7:** Define la función para obtener todos los trabajos desde la base de datos local.
- **Línea 33:** Define la función para obtener trabajos por profesión.

##### 2.2.3. routes/jobsRoutes.js
Este archivo define las rutas para las operaciones relacionadas con las ofertas de trabajo.

- **Línea 1:** Importa express para crear rutas.
- **Línea 2:** Importa el controlador de trabajos.
- **Línea 4:** Crea un nuevo router de express.
- **Línea 7:** Define la ruta para obtener todas las ofertas de trabajo.
- **Línea 9:** Define la ruta para obtener ofertas de trabajo por profesión.
- **Línea 11:** Define la ruta para obtener estadísticas de ofertas de trabajo.
- **Línea 13:** Define la ruta para buscar ofertas de trabajo.
- **Línea 15:** Exporta el router.

##### 2.2.4. sync/syncController.js
Este archivo contiene la lógica para gestionar la sincronización de datos con el servidor de scraping.

- **Línea 1:** Define la clase SyncController.
- **Línea 2:** Constructor que inicializa el servicio de scraping.
- **Línea 7:** Define la función para obtener el estado de sincronización.
- **Línea 29:** Define la función para forzar la sincronización manual.

##### 2.2.5. sync/syncRoutes.js
Este archivo define las rutas para las operaciones de sincronización.

- **Línea 1:** Importa express para crear rutas.
- **Línea 2:** Importa el controlador de sincronización.
- **Línea 4:** Crea un nuevo router de express.
- **Línea 7:** Define la ruta para obtener el estado de sincronización.
- **Línea 9:** Define la ruta para obtener estadísticas de sincronización.
- **Línea 11:** Define la ruta para forzar la sincronización manual.
- **Línea 13:** Define la ruta para obtener logs de sincronización.
- **Línea 15:** Define la ruta para limpiar la caché de trabajos.
- **Línea 17:** Exporta el router.

##### 2.2.6. websocket/scrapingController.js
Este archivo contiene la lógica para gestionar las operaciones de scraping mediante WebSocket.

- **Línea 1:** Define la clase ScrapingController.
- **Línea 2:** Constructor que inicializa el servicio de scraping.
- **Línea 6:** Configura los manejadores de eventos del servicio.
- **Línea 21:** Define la función para iniciar el scraping para una profesión.

##### 2.2.7. websocket/scrapingRoutes.js
Este archivo define las rutas para las operaciones de scraping mediante WebSocket.

- **Línea 1:** Importa express para crear rutas.
- **Línea 2:** Importa el controlador de scraping.
- **Línea 4:** Crea un nuevo router de express.
- **Línea 7:** Define la ruta para iniciar el scraping.
- **Línea 9:** Define la ruta para sincronizar trabajos.
- **Línea 11:** Define la ruta para validar una profesión.
- **Línea 13:** Define la ruta para obtener las profesiones disponibles.
- **Línea 15:** Exporta el router.

##### 2.2.8. websocket/scrapingService.js
Este archivo implementa el servicio de scraping que se comunica con el servidor de scraping mediante WebSocket.

- **Línea 1:** Importa WebSocket para establecer conexiones WebSocket.
- **Línea 2:** Importa las funciones para insertar datos en la base de datos.
- **Línea 4:** Define la clase ScrapingService.
- **Línea 5:** Constructor que inicializa las propiedades del servicio.
- **Línea 23:** Define la función para inicializar la conexión al servidor de scraping.
- **Línea 32:** Define la función para conectar al WebSocket del servidor de scraping.

##### 2.2.9. websocket/scrapingServiceSingleton.js
Este archivo implementa el patrón Singleton para el servicio de scraping, asegurando que solo haya una instancia del servicio en toda la aplicación.

- **Línea 1:** Importa el servicio de scraping.
- **Línea 4:** Variable para almacenar la instancia del servicio.
- **Línea 6:** Define la función para obtener la instancia del servicio.
- **Línea 12:** Exporta la función por defecto.

---

*Nota: Esta documentación está basada en los comentarios encontrados en cada archivo y en el análisis del código. Pueden haber más funcionalidades o detalles implementados que no estén completamente reflejados en esta documentación.*