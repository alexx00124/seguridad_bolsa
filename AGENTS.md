# AGENTS.md

Guia para agentes que trabajan en este repositorio. El proyecto tiene tres
componentes principales: Backend (Node/Express), Frontend (React/Vite) y un
microservicio de scraping (Node/Express). Esta guia resume comandos y estilo.

## Comportamiento de la IA
- La inteligencia artificial debe responder siempre en español

## Alcance rapido
- Directorio raiz: `Bolsa_Empleo/`
- Frontend: `Frontend/` (React 19 + Vite + Tailwind)
- Backend: `Backend/` (Node/Express + Prisma)
- Scraping: `scraping_udc_talento-main/` (Node/Express + Prisma SQLite)
- Formateo y linting con Biome en Frontend y Backend

## Reglas de Cursor/Copilot
- No hay reglas de Cursor en `.cursor/rules/` ni `.cursorrules`.
- No hay reglas de Copilot en `.github/copilot-instructions.md`.

## Comandos (raiz)
- `npm install`: instala husky/lint-staged del repo raiz
- `npm run lint-staged`: ejecuta lint-staged dentro de `Frontend/`

## Comandos Frontend (Vite)
Ejecutar desde `Frontend/`.

Desarrollo y build
- `npm install`
- `npm run dev`: servidor Vite con HMR
- `npm run build`: build de produccion en `Frontend/dist/`
- `npm run preview`: vista previa del build

Lint y formato
- `npm run lint`: `biome lint --error-on-warnings ./src`
- `npm run format`: `biome format --write`
- `npm run lint-staged`: usa Biome en archivos stageados

Tests
- No hay runner de tests configurado en el Frontend.
- Para cambios de UI: usar `npm run dev` y `npm run build`.
- Si se agregan tests, documentar el comando para un test unico aqui.

## Comandos Backend (Express)
Ejecutar desde `Backend/`.

Desarrollo y ejecucion
- `npm install`
- `npm run dev`: `node --watch server.js`
- `npm run dev:verbose`: `node --watch --inspect=0.0.0.0:9229 server.js`
- `npm start`: carga `.env` y ejecuta `server.js`
- `npm run start:dev`: usa `.env.local`
- `npm run start:prod`: usa `.env.production`

Lint y formato
- `npm run lint`: `biome lint --error-on-warnings .`
- `npm run format`: `biome format --write .`
- `npm run lint-staged`: usa Biome en archivos stageados

Prisma y datos
- `npm run prisma:generate`: genera cliente Prisma
- `npm run prisma:migrate`: migraciones en desarrollo
- `npm run prisma:migrate:prod`: migraciones en produccion
- `npm run prisma:studio`: UI de Prisma Studio
- `npm run prisma:studio:cloud`: Studio sin abrir navegador
- `npm run db:init`: inicializa roles
- `npm run db:backup`: backup

Docker
- `npm run docker:build`: build de imagen
- `npm run docker:run`: ejecuta contenedor con volumen `data/`
- `npm run docker:dev`: contenedor con `.env.local`
- `npm run docker:prod`: contenedor con `.env.production`

Tests
- No hay runner de tests en Backend.
- Para validacion: usar `npm run lint` y flujos manuales.
- `Backend/http-tests/*.http` contiene pruebas para HTTP (manual).

## Comandos Scraping (microservicio)
Ejecutar desde `scraping_udc_talento-main/`.

Desarrollo
- `npm install`
- `npm run dev`: `node server.js`

Tests
- No hay runner de tests configurado.

## Guia de estilo general (todos los paquetes)
- Usa JavaScript ESM (archivos con `type: module`).
- Evita cambios de formato manuales: usa Biome.
- Mantener funciones pequeñas y modulares; evita archivos monoliticos.
- No agregar secretos en el repo; usa `.env`, `.env.local`, `.env.production`.
- Preferir constantes para valores repetidos (URLs, rutas, codigos).
- Revisar dependencias: no agregar paquetes sin necesidad.

## Imports
- Deja que Biome organize imports automaticamente.
- Evita imports no usados; Biome los detecta.
- Mantener imports con efectos laterales al inicio del archivo.
- Usa rutas relativas dentro del paquete; no hay alias definidos.

## Formato Frontend (Biome)
- Indentacion: tabs (config de `Frontend/biome.json`).
- Comillas: dobles.
- Organizacion de imports: habilitada (`assist.actions.source.organizeImports`).

## Formato Backend (Biome)
- Indentacion: 2 espacios.
- Line width: 100.
- Comillas: simples.
- Trailing commas: `es5`.

## Convenciones de nombres
Frontend
- Componentes React en PascalCase: `UserProfile.jsx`.
- Hooks con prefijo `use`: `useAuth.js`.
- Contextos con sufijo `Context`: `AuthContextt.jsx`.
- Rutas en `Frontend/src/routes/`.
- Servicios en `Frontend/src/services/`.

Backend
- Controladores en `Backend/src/controllers/`.
- Middlewares en `Backend/src/middleware/`.
- Modulos feature en `Backend/src/modules/`.
- Archivos utilitarios en `Backend/src/services/` o `Backend/src/scripts/`.

Scraping
- Rutas en `scraping_udc_talento-main/routes/`.
- Workers en `scraping_udc_talento-main/workers/`.
- Utilidades en `scraping_udc_talento-main/utils/`.

## Manejo de errores
- Backend: usar `try/catch` en operaciones async y responder con estado HTTP.
- Evitar devolver errores crudos; normalizar mensajes al cliente.
- Loggear con el logger del backend cuando aplique.
- Propagar errores con `next(err)` si el middleware de errores existe.

## Logging y trazas
- Backend usa Winston (config en `Backend/config/logger.js`).
- Mantener logs relevantes; evitar logs verbosos en produccion.

## Estilo de API y datos
- Validar entradas en middleware (`Backend/src/middleware/validation.js`).
- Mantener contratos JSON consistentes (camelCase).
- No mezclar responsabilidades: controladores -> servicios -> data.

## UI y estilos (Frontend)
- Tailwind se usa para estilos; evitar CSS global innecesario.
- Reutilizar componentes existentes en `Frontend/src/components/`.
- Mantener layouts en `Frontend/src/components/common/Layout/`.
- Estados de carga y error visibles en flujos de auth y dashboard.

## Prisma
- Cambios de schema en `Backend/prisma/schema.prisma`.
- Ejecutar `npm run prisma:generate` y `npm run prisma:migrate`.
- Para scraping, schema en `scraping_udc_talento-main/prisma/schema.prisma`.

## Sugerencias para nuevos tests
- No hay framework actual; si agregas uno, documenta:
  - comando para ejecutar todos los tests
  - comando para un test unico (por ruta/archivo)
  - ubicacion de fixtures

## Buenas practicas de commits/PR
- Mensajes cortos y descriptivos; el repo no tiene convension estricta.
- PRs con resumen, comandos ejecutados y capturas para UI.

## Checklist rapido antes de entregar
- `npm run lint` (Frontend/Backend segun aplique)
- `npm run build` en Frontend si tocaste UI
- Verificar cambios en endpoints si modificaste rutas
- Actualizar docs internas si cambiaste comandos o flujos
