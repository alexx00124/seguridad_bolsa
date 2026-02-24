# HU-01 - Evidencia de compatibilidad en navegadores de escritorio

## Objetivo
Demostrar compatibilidad del flujo de autenticacion (registro y acceso) en navegadores modernos de escritorio para cumplir el criterio 24 de la HU-01.

## Alcance
- Modulo: autenticacion de estudiantes activos y egresados
- Entorno: Frontend + ApiGateway + ms-auth
- Rutas evaluadas:
  - `/auth`
  - `/forgot-password`
  - `/reset-password?token=<token>`
  - `/dashboard/*` (rutas protegidas)

## Evidencia tecnica automatizada
- Build de Frontend ejecutado correctamente:
  - Comando: `npm run build` (en `Frontend/`)
  - Resultado: build exitoso (Vite)
  - Fecha: 2026-02-23

## Matriz de compatibilidad (escritorio)
Estado sugerido:
- `OK`: flujo completo sin bloqueos
- `PARCIAL`: funciona con observaciones
- `FAIL`: no cumple

| Navegador | Version | Login | Registro | Recuperar clave | Reset clave | Logout | Ruta protegida sin sesion | Estado | Observaciones |
|---|---:|---|---|---|---|---|---|---|---|
| Chrome | 122+ | Pendiente | Pendiente | Pendiente | Pendiente | Pendiente | Pendiente | Pendiente | |
| Edge | 122+ | Pendiente | Pendiente | Pendiente | Pendiente | Pendiente | Pendiente | Pendiente | |
| Firefox | 123+ | Pendiente | Pendiente | Pendiente | Pendiente | Pendiente | Pendiente | Pendiente | |

## Checklist de validacion manual
1. Abrir `/auth` y validar render correcto del formulario de login.
2. Intentar enviar login vacio y validar mensajes de requeridos.
3. Probar formato invalido de email y validar mensaje.
4. Probar credenciales invalidas y validar error generico.
5. Probar registro completo con terminos aceptados.
6. Probar recuperacion de contraseña (`/forgot-password`).
7. Probar reset de contraseña con token valido y token invalido/expirado.
8. Iniciar sesion, esperar inactividad y validar expiracion de sesion.
9. Cerrar sesion manualmente y validar redireccion a `/auth`.
10. Intentar abrir `/dashboard/profile` sin sesion y validar bloqueo/redireccion.

## Resultado de criterio 24
- Estado actual: Pendiente de ejecucion manual en Chrome, Edge y Firefox.
- Criterio se marca como **cumplido** cuando las 3 filas de la matriz queden en `OK`.
