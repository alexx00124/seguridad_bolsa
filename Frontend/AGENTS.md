# Repository Guidelines

## Estructura del proyecto y organizacion de modulos
- `src/` contiene la app React (Vite). Zonas clave: `components/`, `pages/`, `routes/`, `context/`, `hooks/` y `services/` (clientes API + helpers de auth).
- `public/` guarda assets estaticos servidos tal cual (imagenes, iconos).
- `config/` incluye configuraciones compartidas como `config/axiosSetup.js`.
- `dist/` es la salida del build de produccion.

## Comandos de build, test y desarrollo
- `npm run dev` levanta el servidor de Vite con HMR.
- `npm run build` genera el bundle de produccion en `dist/`.
- `npm run preview` sirve el build de produccion localmente.
- `npm run lint` ejecuta ESLint en el repo.
- `npm run format` formatea el codigo con Biome.

## Estilo de codigo y convenciones de nombres
- La identacion usa tabs; el formateo lo gestiona Biome (`biome.json`).
- JavaScript/JSX usa comillas dobles; los imports se organizan al formatear.
- Componentes React en PascalCase (`ProfileForm.jsx`); hooks con patron `useX` (`useAuth.js`).
- Mantener modulos API en `src/services/api/` y reutilizar clientes en `src/services/utils/`.

## Lineamientos de testing
- No hay un runner de tests configurado. Si se agregan tests, documentar el framework y sumar scripts en `package.json`.
- Mientras tanto, validar cambios con `npm run dev` y `npm run build`.

## Commits y pull requests
- Los commits recientes son cortos, descriptivos y a veces en espanol (ej. `Version del 9/12`). No hay convencion estricta; mantener mensajes concisos y claros.
- Los PRs deben incluir un resumen, notas de testing (comandos usados) y capturas para cambios de UI.

## Notas de despliegue
- Existe `vercel.json`; mantener cambios de despliegue al minimo y documentarlos en el PR.
