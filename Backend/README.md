# 🚀 Bolsa de Empleo API

Sistema de bolsa de empleo con autenticación Google OAuth 2.0, gestión de perfiles de usuario y API RESTful completa.

## 📋 Características

- ✅ Autenticación con Google OAuth 2.0
- ✅ Gestión de usuarios y perfiles
- ✅ Sistema de roles (Candidato/Empleador)
- ✅ API RESTful con endpoints documentados
- ✅ Base de datos PostgreSQL con Prisma ORM
- ✅ Rate limiting y seguridad
- ✅ Subida de archivos (CV, imágenes) a Google Drive
- ✅ Dockerización para producción
- ✅ Logging con Winston

## 🛠️ Tecnologías

- **Backend**: Node.js + Express.js
- **Base de datos**: PostgreSQL
- **ORM**: Prisma
- **Almacenamiento de archivos**: Google Drive API
- **Autenticación**: Google OAuth 2.0 + JWT
- **Documentación**: Endpoints RESTful documentados
- **Contenedores**: Docker
- **Logging**: Winston
- **Validación**: Joi
- **Seguridad**: Helmet, CORS, Rate Limiting

## 📦 Instalación

### Prerrequisitos

- Node.js 18+
- PostgreSQL 12+
- npm o yarn
- Cuenta de Google Cloud Platform (para OAuth)

### 1. Clonar el repositorio

```bash
git clone <url-del-repositorio>
cd bolsa-empleo-api
```

### 2. Instalar dependencias

```bash
npm install
```

### 3. Configurar variables de entorno

Crea un archivo `.env` en la raíz del proyecto:

```env
# Servidor
PORT=5000
NODE_ENV=development
HOST=localhost

# Base de datos
DATABASE_URL="postgresql://usuario:password@localhost:5432/bolsa_empleo"
DIRECT_URL="postgresql://usuario:password@localhost:5432/bolsa_empleo"

# Seguridad
JWT_SECRET=tu_jwt_secret_muy_seguro
JWT_EXPIRES_IN=7d
SESSION_SECRET=tu_session_secret_muy_seguro

# Email (opcional)
EMAIL_USER=tu_email@gmail.com
EMAIL_PASS=tu_password_de_aplicacion

# OpenAI (opcional)
OPENAI_API_KEY=tu_openai_api_key

# Google OAuth
GOOGLE_CLIENT_ID=tu_google_client_id
GOOGLE_CLIENT_SECRET=tu_google_client_secret
GOOGLE_REDIRECT_URI=http://localhost:5000/api/auth/google/callback
```

### 4. Configurar Google OAuth

1. Ve a [Google Cloud Console](https://console.cloud.google.com/)
2. Crea un nuevo proyecto o selecciona uno existente
3. Habilita la API de Google+
4. Crea credenciales OAuth 2.0
5. Agrega las URIs de redirección autorizadas:
   - `http://localhost:5000/api/auth/google/callback` (desarrollo)
   - `https://tu-dominio.com/api/auth/google/callback` (producción)

### 5. Configurar base de datos

```bash
# Generar cliente de Prisma
npm run prisma:generate

# Ejecutar migraciones
npm run prisma:migrate

# Poblar datos iniciales (opcional)
npm run prisma:seed
```

### 6. Iniciar el servidor

```bash
# Desarrollo
npm run dev

# Producción
npm start
```

El servidor estará disponible en `http://localhost:5000`

## 🐳 Docker

### Desarrollo con Docker Compose

```bash
# Construir y ejecutar
docker-compose up --build

# Solo ejecutar
docker-compose up

# Ejecutar en segundo plano
docker-compose up -d
```

### Producción

```bash
# Construir imagen
docker build -t bolsa-empleo-api .

# Ejecutar contenedor
docker run -p 5000:5000 --env-file .env bolsa-empleo-api
```

## 📚 API Endpoints

### Autenticación
- `GET /api/auth/google` - Iniciar autenticación con Google
- `GET /api/auth/google/callback` - Callback de Google OAuth
- `POST /api/auth/logout` - Cerrar sesión
- `GET /api/auth/status` - Verificar estado de autenticación

### Usuarios
- `GET /api/users` - Obtener todos los usuarios
- `GET /api/users/:id` - Obtener usuario por ID
- `PUT /api/users/:id` - Actualizar usuario
- `DELETE /api/users/:id` - Eliminar usuario

### Perfil
- `GET /api/profile` - Obtener perfil del usuario autenticado
- `PUT /api/profile` - Actualizar perfil
- `POST /api/profile/avatar` - Subir avatar

### Currículum
- `GET /api/curriculum` - Obtener currículum
- `PUT /api/curriculum` - Actualizar currículum
- `POST /api/curriculum/upload` - Subir archivo CV

### Uploads
- `POST /api/uploads/avatar` - Subir imagen de avatar
- `POST /api/uploads/cv` - Subir archivo de CV

### Roles
- `GET /api/roles` - Obtener todos los roles
- `POST /api/roles` - Crear nuevo rol

## 🗄️ Base de Datos

### Modelos principales

#### UsuarioInfo
- Información básica del usuario
- Relación con roles y autenticación
- Campos: email, roleId, googleAuthCompleted, googleDriveLinked

#### UsuarioAuth
- Tokens de autenticación
- Información de Google OAuth
- Relación con UsuarioInfo

#### Role
- Sistema de roles (Candidato, Empleador)
- Relación con usuarios

### Comandos útiles de Prisma

```bash
# Ver base de datos en navegador
npm run prisma:studio

# Resetear base de datos
npm run prisma:reset

# Generar migración
npm run prisma:migrate:dev

# Aplicar migraciones en producción
npm run prisma:migrate:deploy
```

## 🔧 Scripts disponibles

```bash
npm start              # Iniciar servidor en producción
npm run dev            # Iniciar servidor en desarrollo
npm run prisma:generate # Generar cliente de Prisma
npm run prisma:migrate  # Ejecutar migraciones
npm run prisma:studio   # Abrir Prisma Studio
npm run prisma:seed     # Poblar datos iniciales
npm run docker:build    # Construir imagen Docker
npm run docker:run      # Ejecutar contenedor Docker
```

## 🔒 Seguridad

- **Rate Limiting**: Límites por IP y endpoint
- **CORS**: Configurado para dominios específicos
- **Helmet**: Headers de seguridad
- **JWT**: Tokens seguros con expiración
- **Validación**: Joi para validar datos de entrada
- **Sanitización**: Prevención de inyecciones

## 📝 Logging

El sistema utiliza Winston para logging con diferentes niveles:

- **Error**: Errores críticos
- **Warn**: Advertencias
- **Info**: Información general
- **Debug**: Información de depuración

Los logs se guardan en:
- `logs/error.log` - Solo errores
- `logs/combined.log` - Todos los logs
- Consola (desarrollo)

## 🚀 Despliegue

### Variables de entorno para producción

```env
NODE_ENV=production
DATABASE_URL="postgresql://usuario:password@host:5432/db"
JWT_SECRET=jwt_secret_muy_seguro_para_produccion
GOOGLE_CLIENT_ID=client_id_de_produccion
GOOGLE_CLIENT_SECRET=client_secret_de_produccion
GOOGLE_REDIRECT_URI=https://tu-dominio.com/api/auth/google/callback
```

### Pasos para despliegue

1. Configurar base de datos PostgreSQL
2. Configurar variables de entorno
3. Ejecutar migraciones: `npm run prisma:migrate:deploy`
4. Construir y ejecutar con Docker
5. Configurar proxy reverso (Nginx)
6. Configurar SSL/TLS

---

**Desarrollado con ❤️ para facilitar la búsqueda de empleo**