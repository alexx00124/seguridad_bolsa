# 🚀 Bolsa de Empleo - Proyecto Completo

Sistema integral de bolsa de empleo con autenticación Google OAuth 2.0, gestión de perfiles de usuario, scraping de ofertas laborales y API RESTful completa. El proyecto se divide en tres componentes principales: Backend, Frontend y un microservicio de scraping de empleos.

## 📋 Características Generales

### Backend
- ✅ Autenticación con Google OAuth 2.0
- ✅ Gestión de usuarios y perfiles
- ✅ Sistema de roles (Candidato/Empleador)
- ✅ API RESTful con endpoints documentados
- ✅ Base de datos PostgreSQL con Prisma ORM
- ✅ Rate limiting y seguridad
- ✅ Subida de archivos (CV, imágenes) a Google Drive
- ✅ Dockerización para producción
- ✅ Logging con Winston
- ✅ Integración con IA para procesamiento de currículums
- ✅ WebSocket para interacción en tiempo real
- ✅ Scraping de ofertas laborales

### Frontend
- ✅ Interfaz moderna con React 19
- ✅ Enrutamiento con React Router DOM 7
- ✅ Estilos con TailwindCSS 4
- ✅ Autenticación basada en cookies
- ✅ Formularios y flujos de autenticación
- ✅ Dashboards y vistas de usuario/admin
- ✅ Integración con la API del backend
- ✅ Manejo de estado local mediante Hooks
- ✅ Componentes reutilizables

### Microservicio de Scraping
- ✅ Scraping de ofertas laborales en tiempo real
- ✅ WebSocket para comunicación en tiempo real
- ✅ Almacenamiento en SQLite
- ✅ API REST para consultas
- ✅ Validación de profesiones
- ✅ Workers para procesamiento paralelo

## 🏗️ Estructura del Proyecto

```
Bolsa_Empleo/
├── .git/
├── .vscode/
│   └── settings.json
├── Backend/
│   ├── .dockerignore
│   ├── .gitignore
│   ├── docker-compose.yml
│   ├── Dockerfile
│   ├── info.txt
│   ├── jsconfig.json
│   ├── package-lock.json
│   ├── package.json
│   ├── README.md
│   ├── server.js
│   ├── start.sh
│   ├── config/
│   │   ├── cors.js
│   │   ├── database.js
│   │   └── logger.js
│   ├── http-tests/
│   │   ├── frontend-routes.http
│   │   └── server-tests.http
│   ├── prisma/
│   │   └── schema.prisma
│   ├── scripts/
│   │   ├── backup.js
│   │   ├── cronBackup.js
│   │   ├── initRoles.js
│   │   └── secret.js
│   └── src/
│       ├── controllers/
│       │   ├── auth/
│       │   │   ├── googleAuth.js
│       │   │   ├── googleDriveController.js
│       │   │   ├── index.js
│       │   │   ├── passwordAuth.js
│       │   │   ├── tokenAuth.js
│       │   │   └── userProfile.js
│       │   ├── backupController.js
│       │   ├── curriculumController.js
│       │   ├── perfilController.js
│       │   ├── roleController.js
│       │   ├── uploadController.js
│       │   └── userController.js
│       ├── middleware/
│       │   ├── auth.js
│       │   ├── googleDrive.js
│       │   ├── rateLimitMiddleware.js
│       │   ├── requireBothGoogleAuths.js
│       │   ├── validateGoogleDriveTokens.js
│       │   └── validation.js
│       ├── modules/
│       │   ├── ia/
│       │   │   ├── curriculum-processor/
│       │   │   │   ├── controller.js
│       │   │   │   ├── routes.js
│       │   │   │   └── service.js
│       │   │   └── index.js
│       │   └── jobs/
│       │       ├── client/
│       │       │   ├── clientController.js
│       │       │   ├── clientRoutes.js
│       │       │   └── index.js
│       │       └── ws/
│       │           ├── database/
│       │           │   ├── database.db-shm
│       │           │   ├── database.db-wal
│       │           │   └── databaseService.js
│       │           ├── routes/
│       │           │   ├── jobsController.js
│       │           │   └── jobsRoutes.js
│       │           ├── sync/
│       │           │   ├── syncController.js
│       │           │   └── syncRoutes.js
│       │           └── websocket/
│       │               ├── scrapingController.js
│       │               ├── scrapingRoutes.js
│       │               ├── scrapingService.js
│       │               └── scrapingServiceSingleton.js
│       ├── routes/
│       │   └── router.js
│       ├── services/
│       └── index.js
├── Frontend/
│   ├── .env
│   ├── .gitignore
│   ├── biome.json
│   ├── index.html
│   ├── package-lock.json
│   ├── package.json
│   ├── vercel.json
│   ├── vite.config.js
│   ├── config/
│   │   └── axiosSetup.js
│   ├── public/
│   │   ├── ICONO.ico
│   │   ├── LOGOTIPO.png
│   │   ├── udc-hero-1.jpg
│   │   ├── udc-hero-2.jpg
│   │   ├── udc-hero-3.jpg
│   │   └── udc.jpg
│   └── src/
│       ├── assets/
│       │   └── layout/
│       │       └── LogoLayout.jsx
│       ├── components/
│       │   ├── auth/
│       │   │   ├── AuthForms/
│       │   │   ├── ForgotPassword/
│       │   │   ├── GoogleAuth/
│       │   │   ├── Logout/
│       │   │   └── ResetPassword/
│       │   ├── common/
│       │   │   ├── AuthRedirect/
│       │   │   ├── Layout/
│       │   │   ├── ProtectedRoute/
│       │   │   └── Sidebar/
│       │   └── dashboard/
│       │       ├── AI/
│       │       ├── Dashboard/
│       │       ├── Jobs/
│       │       └── Profile/
│       ├── context/
│       │   └── AuthContextt.jsx
│       ├── hooks/
│       │   ├── useAuth.js
│       │   └── useTheme.jsx
│       ├── pages/
│       │   ├── AuthPage/
│       │   ├── DashboardPage/
│       │   ├── ErrorPage/
│       │   ├── ForgotPasswordPage/
│       │   ├── HomePage/
│       │   └── ResetPasswordPage/
│       ├── routes/
│       │   └── AppRoutes.jsx
│       ├── services/
│       │   ├── api/
│       │   ├── auth/
│       │   └── utils/
│       ├── utils/
│       │   └── constants.js
│       ├── App.jsx
│       ├── index.css
│       └── main.jsx
└── scraping_udc_talento-main/
    ├── .env
    ├── .env.example
    ├── .gitignore
    ├── config.js
    ├── Dockerfile
    ├── index.html
    ├── package-lock.json
    ├── package.json
    ├── README.MD
    ├── SYNC_README.md
    ├── server.js
    ├── socketRef.js
    ├── client/
    ├── data/
    ├── db/
    ├── prisma/
    │   └── schema.prisma
    ├── routes/
    │   └── professions.js
    ├── scraper/
    │   └── scraper.js
    ├── scripts/
    │   └── initProfessions.js
    ├── tasks/
    │   └── scrapingTask.js
    ├── utils/
    │   └── performance.js
    ├── workers/
    │   └── scraperWorker.js
    └── ws/
        ├── messageHandler.js
        ├── socketUtils.js
        └── websocketServer.js
```

## 📂 Descripción de Carpetas y Archivos

### Backend/

#### Archivos Raíz
- **package.json**: Define las dependencias, scripts y metadatos del proyecto backend
- **server.js**: Punto de entrada principal que inicia el servidor
- **start.sh**: Script para iniciar el servidor en producción
- **docker-compose.yml**: Configuración para ejecutar el backend con Docker Compose
- **Dockerfile**: Definición para crear una imagen Docker del backend
- **.gitignore**: Lista de archivos y carpetas que Git debe ignorar
- **.dockerignore**: Lista de archivos y carpetas que Docker debe ignorar
- **jsconfig.json**: Configuración de JavaScript para el editor
- **info.txt**: Información adicional sobre el proyecto
- **README.md**: Documentación específica del backend

#### Carpeta `config/`
Contiene la configuración de diferentes aspectos del servidor:
- **cors.js**: Configuración del middleware CORS para permitir peticiones desde diferentes orígenes
- **database.js**: Configuración y conexión a la base de datos
- **logger.js**: Configuración del sistema de logging con Winston

#### Carpeta `http-tests/`
Contiene archivos para probar las rutas del backend:
- **frontend-routes.http**: Pruebas para rutas que interactúan con el frontend
- **server-tests.http**: Pruebas generales del servidor

#### Carpeta `prisma/`
Contiene la definición del esquema de la base de datos:
- **schema.prisma**: Define los modelos de la base de datos (UsuarioInfo, UsuarioAuth, UsuarioPerfil, Curriculum, Token, Role)

#### Carpeta `scripts/`
Contiene scripts auxiliares para tareas administrativas:
- **backup.js**: Script para realizar copias de seguridad de la base de datos
- **cronBackup.js**: Script para programar backups automáticos
- **initRoles.js**: Script para inicializar roles predeterminados en la base de datos
- **secret.js**: Script para generar secretos de autenticación

#### Carpeta `src/`
Contiene el código fuente principal del backend:

##### Carpeta `src/controllers/`
Contiene los controladores que manejan la lógica de negocio para cada endpoint:
- **userController.js**: Controlador para gestionar usuarios
- **perfilController.js**: Controlador para gestionar perfiles de usuario
- **curriculumController.js**: Controlador para gestionar currículums
- **roleController.js**: Controlador para gestionar roles de usuario
- **uploadController.js**: Controlador para gestionar subidas de archivos
- **backupController.js**: Controlador para gestionar backups

###### Carpeta `src/controllers/auth/`
Contiene controladores específicos para autenticación:
- **googleAuth.js**: Maneja la autenticación con Google
- **googleDriveController.js**: Controlador para subir archivos a Google Drive
- **index.js**: Exporta todas las funciones de autenticación
- **passwordAuth.js**: Controlador para autenticación con contraseña
- **tokenAuth.js**: Controlador para manejo de tokens
- **userProfile.js**: Controlador para gestionar perfiles de usuario

##### Carpeta `src/middleware/`
Contiene middlewares para procesar solicitudes:
- **auth.js**: Middleware de autenticación JWT
- **googleDrive.js**: Middleware para autenticación con Google Drive
- **rateLimitMiddleware.js**: Middleware para limitar solicitudes
- **requireBothGoogleAuths.js**: Middleware que requiere autenticación Google y Google Drive
- **validateGoogleDriveTokens.js**: Middleware para validar tokens de Google Drive
- **validation.js**: Middleware para validar entradas

##### Carpeta `src/modules/`
Contiene módulos específicos de funcionalidad:

###### Carpeta `src/modules/ia/`
Contiene funcionalidades de inteligencia artificial:
- **index.js**: Exporta las rutas del módulo IA
- Carpeta `curriculum-processor/`: Módulo para procesar currículums con IA
  - **controller.js**: Controlador para el procesamiento de currículums
  - **routes.js**: Definición de rutas para el procesamiento de currículums
  - **service.js**: Lógica de negocio para el procesamiento de currículums

###### Carpeta `src/modules/jobs/`
Contiene funcionalidades relacionadas con ofertas de trabajo:
- Carpeta `client/`: Componentes del cliente para trabajos
  - **clientController.js**: Controlador del cliente de trabajos
  - **clientRoutes.js**: Rutas del cliente de trabajos
  - **index.js**: Exporta las rutas del cliente de trabajos
- Carpeta `ws/`: Componentes para WebSocket de trabajos
  - Carpeta `database/`: Componentes de base de datos para WebSocket
    - **databaseService.js**: Servicio para operaciones de base de datos
    - **database.db-shm, database.db-wal**: Archivos de base de datos SQLite
  - Carpeta `routes/`: Rutas para trabajos
    - **jobsController.js**: Controlador para trabajos
    - **jobsRoutes.js**: Rutas para trabajos
  - Carpeta `sync/`: Componentes de sincronización
    - **syncController.js**: Controlador para sincronización
    - **syncRoutes.js**: Rutas para sincronización
  - Carpeta `websocket/`: Componentes de WebSocket para scraping
    - **scrapingController.js**: Controlador para scraping
    - **scrapingRoutes.js**: Rutas para scraping
    - **scrapingService.js**: Servicio para scraping
    - **scrapingServiceSingleton.js**: Singleton para el servicio de scraping

##### Carpeta `src/routes/`
- **router.js**: Archivo principal que define todas las rutas de la API

### Frontend/

#### Archivos Raíz
- **package.json**: Define las dependencias, scripts y metadatos del proyecto frontend
- **index.html**: Página HTML principal del proyecto
- **vite.config.js**: Configuración del servidor de desarrollo Vite
- **biome.json**: Configuración del formateador de código Biome
- **.env**: Variables de entorno para el frontend
- **.gitignore**: Lista de archivos que Git debe ignorar
- **vercel.json**: Configuración para despliegue en Vercel

#### Carpeta `config/`
- **axiosSetup.js**: Configuración del cliente Axios para peticiones HTTP

#### Carpeta `public/`
Contiene recursos estáticos:
- **ICONO.ico**: Icono del sitio web
- **LOGOTIPO.png**: Logo del proyecto
- **udc-hero-*.jpg**: Imágenes hero para el sitio
- **udc.jpg**: Imagen adicional del proyecto

#### Carpeta `src/`
Contiene el código fuente del frontend:

##### Carpeta `src/assets/`
Contiene recursos estáticos del proyecto:
- Carpeta `layout/`: Contiene componentes de diseño
  - **LogoLayout.jsx**: Componente para mostrar el logo en el layout

##### Carpeta `src/components/`
Contiene componentes reutilizables:

###### Carpeta `src/components/auth/`
Componentes para autenticación:
- **AuthForms/**: Formularios de autenticación
- **ForgotPassword/**: Componentes para recuperación de contraseña
- **GoogleAuth/**: Componentes para autenticación con Google
- **Logout/**: Componentes para cerrar sesión
- **ResetPassword/**: Componentes para restablecer contraseña

###### Carpeta `src/components/common/`
Componentes comunes:
- **AuthRedirect/**: Componentes para redirección de autenticación
- **Layout/**: Componentes de layout
- **ProtectedRoute/**: Componentes para rutas protegidas
- **Sidebar/**: Componentes para la barra lateral

###### Carpeta `src/components/dashboard/`
Componentes para el dashboard:
- **AI/**: Componentes para funcionalidades de IA
- **Dashboard/**: Componentes principales del dashboard
- **Jobs/**: Componentes para ofertas de trabajo
- **Profile/**: Componentes para perfiles de usuario

##### Carpeta `src/context/`
- **AuthContextt.jsx**: Contexto para la autenticación

##### Carpeta `src/hooks/`
Contiene hooks personalizados:
- **useAuth.js**: Hook para la autenticación
- **useTheme.jsx**: Hook para el manejo de temas

##### Carpeta `src/pages/`
Contiene las páginas principales:
- **AuthPage/**: Página de autenticación
- **DashboardPage/**: Página del dashboard
- **ErrorPage/**: Página de errores
- **ForgotPasswordPage/**: Página para recuperar contraseña
- **HomePage/**: Página principal
- **ResetPasswordPage/**: Página para restablecer contraseña

##### Carpeta `src/routes/`
- **AppRoutes.jsx**: Definición de las rutas de la aplicación

##### Carpeta `src/services/`
Contiene servicios para la comunicación con el backend:
- **api/**: Servicios de API
- **auth/**: Servicios de autenticación
- **utils/**: Utilidades para servicios

##### Carpeta `src/utils/`
- **constants.js**: Constantes utilizadas en la aplicación

##### Archivos principales
- **App.jsx**: Componente principal de la aplicación
- **index.css**: Estilos CSS principales
- **main.jsx**: Punto de entrada principal para React

### scraping_udc_talento-main/

#### Archivos Raíz
- **package.json**: Define las dependencias y scripts del microservicio
- **server.js**: Punto de entrada principal del microservicio
- **README.MD**: Documentación específica del microservicio
- **.env**: Variables de entorno para el microservicio
- **.env.example**: Ejemplo de variables de entorno
- **Dockerfile**: Definición para crear una imagen Docker del microservicio
- **config.js**: Configuración del microservicio
- **socketRef.js**: Referencia para conexiones WebSocket
- **index.html**: Página HTML de prueba

#### Carpeta `prisma/`
- **schema.prisma**: Define el esquema de la base de datos SQLite para el microservicio

#### Carpeta `routes/`
- **professions.js**: Rutas REST para manejar profesiones

#### Carpeta `db/`
- **professionService.js**: Servicio para operaciones con profesiones
- **jobService.js**: Servicio para operaciones con trabajos

#### Carpeta `ws/`
Contiene componentes para WebSocket:
- **websocketServer.js**: Configuración del servidor WebSocket
- **messageHandler.js**: Manejo de mensajes WebSocket
- **socketUtils.js**: Utilidades para envío de mensajes WebSocket

#### Carpeta `workers/`
- **scraperWorker.js**: Worker para realizar scraping en segundo plano

#### Carpeta `utils/`
- **performance.js**: Utilidades para métricas de rendimiento

#### Carpeta `scraper/`
- **scraper.js**: Lógica principal para scraping de ofertas laborales

#### Carpeta `scripts/`
- **initProfessions.js**: Script para inicializar profesiones en la base de datos

#### Carpeta `tasks/`
- **scrapingTask.js**: Tareas de scraping programadas

#### Carpeta `client/`
Contiene componentes del cliente (posiblemente para pruebas)

#### Carpeta `data/`
Contiene datos del microservicio

## 🛠️ Tecnologías Utilizadas

### Backend
- **Node.js**: Entorno de ejecución de JavaScript
- **Express**: Framework web para construir la API
- **Prisma**: ORM para la interacción con la base de datos
- **PostgreSQL**: Base de datos relacional
- **Google OAuth 2.0**: Autenticación con Google
- **JWT**: Tokens web JSON para autenticación
- **Passport**: Middleware de autenticación
- **Multer**: Middleware para subida de archivos
- **Nodemailer**: Envío de correos electrónicos
- **OpenAI**: API para inteligencia artificial
- **WebSocket**: Comunicación en tiempo real
- **Docker**: Contenedores para despliegue

### Frontend
- **React 19**: Biblioteca para construir interfaces de usuario
- **React Router DOM 7**: Enrutamiento para aplicaciones React
- **Vite**: Herramienta de build rápida
- **TailwindCSS 4**: Framework CSS utilitario
- **Axios**: Cliente HTTP
- **js-cookie**: Manejo de cookies del lado del cliente
- **Lucide React + Heroicons**: Bibliotecas de iconos

### Microservicio de Scraping
- **Node.js**: Entorno de ejecución de JavaScript
- **Express**: Framework web
- **WebSocket**: Comunicación en tiempo real
- **Prisma**: ORM para SQLite
- **SQLite**: Base de datos ligera
- **Worker Threads**: Procesamiento paralelo
- **HTML + JavaScript**: Frontend de prueba

## 📚 Funcionalidades del Proyecto

### Backend
1. **Autenticación y Autorización**:
   - Login con Google OAuth
   - Login tradicional con email/contraseña
   - Recuperación y restablecimiento de contraseña
   - Roles de usuario (admin, candidato, empleador)
   - Tokens JWT con expiración

2. **Gestión de Usuarios**:
   - Creación, lectura, actualización y eliminación de usuarios
   - Gestión de perfiles de usuario
   - Subida de archivos (fotos de perfil, currículums)
   - Verificación de tokens

3. **Gestión de Currículums**:
   - Creación y actualización de currículums
   - Procesamiento con inteligencia artificial
   - Almacenamiento de información profesional

4. **Integración con Google Drive**:
   - Subida de archivos a Google Drive
   - Gestión de tokens OAuth para acceder a Drive

5. **Sistema de Trabajos**:
   - WebSocket para scraping en tiempo real
   - Almacenamiento de ofertas laborales
   - Sincronización de datos

6. **Seguridad**:
   - Rate limiting
   - Validación de entradas
   - CORS configurado
   - Logging de eventos

### Frontend
1. **Interfaz de Usuario**:
   - Diseño responsivo con TailwindCSS
   - Componentes reutilizables
   - Layouts consistentes

2. **Autenticación**:
   - Formularios de login y registro
   - OAuth con Google
   - Recuperación de contraseña
   - Rutas protegidas

3. **Dashboard**:
   - Vista de usuario y administrador
   - Gestión de perfil
   - Visualización de currículums
   - Funcionalidades de IA

4. **Integración**:
   - Conexión con API del backend
   - Manejo de estado con React Hooks
   - Contextos para autenticación

### Microservicio de Scraping
1. **Scraping de Empleos**:
   - Búsqueda en tiempo real de ofertas laborales
   - Validación de profesiones existentes
   - Almacenamiento en base de datos SQLite

2. **Comunicación**:
   - API REST para consultas y operaciones
   - WebSocket para actualización en tiempo real
   - Mensajes estructurados para diferentes operaciones

3. **Gestión de Datos**:
   - Colecciones por profesión
   - Búsqueda y filtrado de ofertas
   - Operaciones CRUD para datos de empleo

## 🚀 Despliegue

### Backend
1. Configurar variables de entorno
2. Configurar base de datos PostgreSQL
3. Ejecutar migraciones de Prisma
4. Iniciar el servidor

### Frontend
1. Configurar variables de entorno
2. Ejecutar `npm install`
3. Ejecutar `npm run build`
4. Desplegar los archivos estáticos

### Microservicio de Scraping
1. Configurar variables de entorno
2. Configurar base de datos SQLite
3. Ejecutar migraciones de Prisma
4. Iniciar el servidor

## 🤝 Contribuciones

Las contribuciones son bienvenidas. Por favor, crea un issue o un pull request con tus sugerencias.

## 📝 Licencia

Este proyecto está bajo la licencia ISC.

---

**Desarrollado con ❤️ para facilitar la búsqueda de empleo**