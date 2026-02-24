# Contrato minimo de sesion (v1)

## Objetivo
Definir un contrato unico y estable entre Frontend y Backend para controlar autenticacion, routing por subtipo y expiracion de sesion.

## Campos obligatorios
1. `isAuthenticated` (boolean)
   - `true`: la sesion es valida y puede acceder a rutas protegidas.
   - `false`: sesion invalida o expirada.

2. `subtipo` (string)
   - Valores permitidos: `ACTIVO` | `EGRESADO`.
   - Uso: decidir panel por defecto y secciones permitidas del dashboard.

3. `expiresAt` (string ISO-8601 o `null`)
   - Ejemplo: `2026-02-23T18:30:00.000Z`.
   - Uso: sincronizar advertencia de inactividad y cierre de sesion.

## Respuesta minima esperada (ejemplo)
```json
{
  "isAuthenticated": true,
  "subtipo": "ACTIVO",
  "expiresAt": "2026-02-23T18:30:00.000Z"
}
```

## Reglas de consumo en Frontend
- Si `isAuthenticated === false` -> redirigir a `/auth`.
- Si `subtipo === "ACTIVO"` -> ruta por defecto `/dashboard/profile`.
- Si `subtipo === "EGRESADO"` -> ruta por defecto `/dashboard/jobs`.
- Si una seccion no esta permitida para el subtipo -> redirigir a su ruta por defecto.
- Si `expiresAt` es `null` -> usar timeout de inactividad configurado en FE como fallback temporal.

## Compatibilidad y fallback
- Mientras el backend migra, Frontend extrae `subtipo` desde claves candidatas:
  - `subtipoEstudiante`, `subtipo`, `studentSubtype`.
- `expiresAt` se toma de `expiresAt`, `sessionExpiresAt` o `session.expiresAt`.
- Si los campos no existen, se mantiene comportamiento seguro por defecto (sin elevar permisos).

## Criterios de aceptacion
- El contexto de auth expone siempre `sessionContract` con 3 campos.
- Dashboard y Sidebar aplican visibilidad y rutas por `subtipo`.
- El contrato queda documentado y versionado en este archivo.
