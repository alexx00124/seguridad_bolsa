# 🚀 Bolsa de Empleo - Proyecto Completo

Sistema integral de bolsa de empleo basado en microservicios con arquitectura hexagonal, ApiGateway y frontend React. Incluye autenticación por sesión, gestión de hojas de vida, ofertas, análisis de coincidencia, recomendaciones y scraping.

## 📋 Características Generales

### ApiGateway
- ✅ Punto único de entrada para el Frontend
- ✅ Reenvío de requests a microservicios
- ✅ Propaga `Authorization: Session <session_id>`
- ✅ CORS configurable y endpoint de health

### Microservicios (Hexagonal)
- ✅ `ms-auth`: registro, login, sesiones
- ✅ `ms-cv`: hoja de vida, PDF, imagen de perfil, almacenamiento externo
- ✅ `ms-jobs`: catálogo de trabajos (lectura pública, escritura autenticada)
- ✅ `ms-matching`: análisis de coincidencia CV vs trabajo
- ✅ `ms-recommendation`: recomendaciones de estudio
- ✅ `ms-scraping`: ingesta de ofertas

### Frontend
- ✅ Interfaz moderna con React 19
- ✅ Enrutamiento con React Router DOM 7
- ✅ Estilos con TailwindCSS 4
- ✅ Autenticación basada en `session_id`
- ✅ Dashboards y vistas por rol
- ✅ Integración con ApiGateway

## 🏗️ Estructura del Proyecto

```
Bolsa_Empleo/
├── ApiGateway/
│   ├── package.json
│   └── src/
│       ├── adapters/
│       ├── application/
│       ├── domain/
│       ├── infra/
│       ├── middleware/
│       ├── ports/
│       └── routes/
├── services/
│   ├── ms-auth/
│   │   ├── package.json
│   │   └── src/
│   │       ├── domain/
│   │       ├── application/
│   │       ├── ports/
│   │       ├── adapters/
│   │       └── infra/
│   ├── ms-cv/
│   │   ├── package.json
│   │   └── src/
│   │       ├── domain/
│   │       ├── application/
│   │       ├── ports/
│   │       ├── adapters/
│   │       └── infra/
│   ├── ms-jobs/
│   │   ├── package.json
│   │   └── src/
│   │       ├── domain/
│   │       ├── application/
│   │       ├── ports/
│   │       ├── adapters/
│   │       └── infra/
│   ├── ms-matching/
│   │   ├── package.json
│   │   └── src/
│   │       ├── domain/
│   │       ├── application/
│   │       ├── ports/
│   │       ├── adapters/
│   │       └── infra/
│   ├── ms-recommendation/
│   │   ├── package.json
│   │   └── src/
│   │       ├── domain/
│   │       ├── application/
│   │       ├── ports/
│   │       ├── adapters/
│   │       └── infra/
│   └── ms-scraping/
│       ├── package.json
│       └── src/
│           ├── domain/
│           ├── application/
│           ├── ports/
│           ├── adapters/
│           └── infra/
├── Frontend/
│   ├── package.json
│   └── src/
├── prisma/
│   ├── migrations/
│   └── schema.prisma
├── infra/
├── scripts/
└── scraping_udc_talento-main/
```

## 📂 Descripción de Carpetas y Archivos

### ApiGateway/
- **src/infra**: servidor Express y configuración
- **src/adapters/http**: proxy hacia microservicios
- **src/domain**: errores del gateway
- **src/routes**: rutas expuestas (ej. `/auth`, `/cv`, `/jobs`, etc.)

### services/
Cada microservicio sigue arquitectura hexagonal:
- **src/domain**: reglas y modelos de negocio
- **src/application**: casos de uso
- **src/ports**: contratos (interfaces) entre dominio y adaptadores
- **src/adapters**: HTTP, persistencia, storage, integraciones
- **src/infra**: servidor y wiring

Microservicios:
- **ms-auth**: autenticación y sesiones
- **ms-cv**: hoja de vida y archivos (PDF/imagen)
- **ms-jobs**: catálogo de ofertas
- **ms-matching**: análisis de coincidencias
- **ms-recommendation**: recomendaciones de estudio
- **ms-scraping**: ingesta de trabajos

Cada servicio tiene su README con endpoints y errores.

### prisma/
- **schema.prisma**: esquema PostgreSQL compartido
- **migrations/**: historial de migraciones

### Frontend/
- **src/components**: componentes reutilizables
- **src/pages**: páginas principales
- **src/routes**: rutas de la app
- **src/services**: cliente HTTP y servicios de dominio

### infra/
- Infraestructura y despliegue (contenedores, scripts o configuraciones)

### scripts/
- Scripts de soporte para tooling y mantenimiento

### scraping_udc_talento-main/
- Servicio standalone de scraping (no integrado al ApiGateway)

## 🛠️ Tecnologías Utilizadas

### ApiGateway y Microservicios
- **Node.js**
- **Express**
- **Prisma**
- **PostgreSQL**
- **Arquitectura Hexagonal (Ports/Adapters)**

### Frontend
- **React 19**
- **React Router DOM 7**
- **Vite**
- **TailwindCSS 4**
- **Axios**

## 📚 Funcionalidades del Proyecto

### ApiGateway
1. **Entrada unificada**
   - Proxy hacia `/auth`, `/cv`, `/jobs`, `/matching`, `/recommendations`, `/scraping`
2. **Salud y errores**
   - `GET /health` y errores de upstream normalizados

### Microservicios
1. **ms-auth**
   - Registro, login, sesión actual y logout
2. **ms-cv**
   - CRUD de hoja de vida, estado, visibilidad y archivos
3. **ms-jobs**
   - Listado público y administración autenticada de trabajos
4. **ms-matching**
   - Análisis de coincidencia CV vs trabajo
5. **ms-recommendation**
   - Planes de estudio y recursos asociados
6. **ms-scraping**
   - Ingesta de trabajos individuales o masivos

### Frontend
1. **Autenticación**
   - Login, registro y manejo de sesión
2. **Dashboard**
   - Gestión de perfil, CV y ofertas
3. **Integración**
   - Consumo del ApiGateway con `Authorization: Session <session_id>`

## 🚀 Despliegue

### ApiGateway
1. Configurar variables de entorno (`MS_*_URL`, `FRONTEND_URLS`)
2. Iniciar el servidor

### Microservicios
1. Configurar `.env` raíz con `DATABASE_URL`
2. Ejecutar migraciones Prisma desde `prisma/`
3. Iniciar cada servicio (`ms-auth`, `ms-cv`, `ms-jobs`, `ms-matching`, `ms-recommendation`, `ms-scraping`)

### Frontend
1. Configurar variables de entorno
2. Ejecutar `npm install`
3. Ejecutar `npm run build`
4. Desplegar los archivos estáticos

### Desarrollo local (todo junto)
- `npm run dev:all`

## 🤝 Contribuciones

Las contribuciones son bienvenidas. Por favor, crea un issue o un pull request con tus sugerencias.

## 📝 Licencia

Este proyecto está bajo la licencia ISC.

---

**Desarrollado con ❤️ para facilitar la búsqueda de empleo**
