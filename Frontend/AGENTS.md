# Guia de agentes (Frontend)

La guia principal vive en `AGENTS.md` en la raiz del repo. Este archivo solo
resume notas especificas del Frontend.

## Comandos rapidos
- `npm run dev`: servidor Vite con HMR.
- `npm run build`: build de produccion en `Frontend/dist/`.
- `npm run preview`: previsualizacion del build.
- `npm run lint`: `biome lint --error-on-warnings ./src`.
- `npm run format`: `biome format --write`.

## Estilo
- Indentacion con tabs; comillas dobles; imports organizados por Biome.
- Componentes en PascalCase y hooks con prefijo `use`.
- Mantener servicios en `Frontend/src/services/` y rutas en `Frontend/src/routes/`.

## Testing
- No hay runner de tests; validar cambios con `npm run dev` y `npm run build`.

## Despliegue
- Existe `Frontend/vercel.json`; documentar cambios en PRs.
