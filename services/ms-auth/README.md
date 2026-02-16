Documentación ms-auth (para Frontend)
Base
- Servicio: ms-auth
- Auth: session_id por header
- Header: Authorization: Session <session_id>
- Sin JWT, sin cookies, sin Google.
---
Endpoints
1) Registrar usuario
POST /auth/register
Body
{
  email: correo@dominio.com,
  password: minimo8,
  rol: ESTUDIANTE | FUNCIONARIO,
  tipoDocumento: CC | CE | TI | PAS,
  numeroDocumento: 123456789,
  nombres: Juan Carlos,
  apellidos: Perez Gomez,
  subtipoEstudiante: ACTIVO | EGRESADO
}
Notas
- subtipoEstudiante obligatorio si rol = ESTUDIANTE.
- subtipoEstudiante no permitido si rol = FUNCIONARIO.
Response 201
{
  user: {
    id: uuid,
    email: correo@dominio.com,
    rol: ESTUDIANTE,
    nombres: Juan Carlos,
    apellidos: Perez Gomez,
    tipoDocumento: CC,
    numeroDocumento: 123456789,
    subtipoEstudiante: ACTIVO
  },
  sessionId: uuid-session
}
---
2) Login
POST /auth/login
Body
{
  email: correo@dominio.com,
  password: minimo8
}
Response 200
{
  user: {
    id: uuid,
    email: correo@dominio.com,
    rol: ESTUDIANTE,
    nombres: Juan Carlos,
    apellidos: Perez Gomez,
    tipoDocumento: CC,
    numeroDocumento: 123456789,
    subtipoEstudiante: ACTIVO
  },
  sessionId: uuid-session
}
---
3) Me (sesion actual)
GET /auth/me
Header
Authorization: Session <session_id>
Response 200
{
  user: {
    id: uuid,
    email: correo@dominio.com,
    rol: ESTUDIANTE,
    nombres: Juan Carlos,
    apellidos: Perez Gomez,
    tipoDocumento: CC,
    numeroDocumento: 123456789,
    subtipoEstudiante: ACTIVO
  }
}
---
4) Logout
POST /auth/logout
Header
Authorization: Session <session_id>
Response 200
{
  ok: true
}
---
Catálogo de errores (ms-auth)
Formato estándar
{
  error: {
    code: CODIGO_ERROR,
    message: Mensaje en español para programadores.,
    httpStatus: 400,
    details: {
      campo: detalle específico
    }
  }
}
Errores y cuándo se disparan
1) INVALID_PAYLOAD (400)
- Se envía cuando falta un campo requerido o el formato es inválido.
- Ejemplos:
  - email inválido
  - password < 8
  - rol no permitido
  - tipoDocumento fuera de CC|CE|TI|PAS
  - subtipoEstudiante inválido o fuera de lugar
2) EMAIL_ALREADY_EXISTS (409)
- Se dispara cuando intentas registrar un email ya existente.
3) INVALID_CREDENTIALS (401)
- Se dispara en login si email no existe o password no coincide.
4) SESSION_REQUIRED (401)
- Falta el header Authorization: Session <id> en /auth/me o /auth/logout.
5) SESSION_NOT_FOUND (401)
- El session_id no existe en DB.
6) SESSION_EXPIRED (401)
- La sesión está expirada o revocada.
7) USER_NOT_FOUND (404)
- Session válida pero usuario no existe.
---
Validaciones por campo (register)
- email: formato válido
- password: mínimo 8
- rol: ESTUDIANTE | FUNCIONARIO
- tipoDocumento: CC | CE | TI | PAS
- numeroDocumento: requerido
- nombres: requerido
- apellidos: requerido
- subtipoEstudiante: requerido si rol=ESTUDIANTE (ACTIVO | EGRESADO)
---
Validaciones pendientes (por definir)
- longitud mínima y máxima de numeroDocumento por tipo
- formato permitido de numeroDocumento (numérico vs alfanumérico)
- longitud mínima y máxima de telefono (si se agrega al registro)
- formato de telefono (prefijo país, signos permitidos)
- longitud mínima y máxima de nombres y apellidos
---
Recomendación para Frontend (uso de session_id)
- Guardar sessionId en memoria o localStorage.
- En cada request al Gateway:
    Authorization: Session <session_id>
  
---
