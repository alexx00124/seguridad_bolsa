# ms-matching

Documentación ms-matching (para Frontend)

Base
- Servicio: ms-matching
- Requiere session_id por header
- Header: Authorization: Session <session_id>
---
Endpoints
1) Crear analisis de coincidencia
POST /matching
Header
Authorization: Session <session_id>
Body
{
  hojaVidaId: "uuid",
  trabajoId: "uuid",
  puntaje: 0.85
}
Response 201
{
  match: {
    id: "uuid",
    usuarioId: "uuid",
    hojaVidaId: "uuid",
    trabajoId: "uuid",
    puntaje: 0.85
  }
}
---
2) Listar mis analisis
GET /matching/me
Header
Authorization: Session <session_id>
Response 200
{
  items: [
    {
      id: "uuid",
      usuarioId: "uuid",
      hojaVidaId: "uuid",
      trabajoId: "uuid",
      puntaje: 0.85
    }
  ]
}
---
3) Obtener analisis por ID
GET /matching/:id
Header
Authorization: Session <session_id>
Response 200
{
  match: {
    id: "uuid",
    usuarioId: "uuid",
    hojaVidaId: "uuid",
    trabajoId: "uuid",
    puntaje: 0.85
  }
}
---
4) Eliminar analisis
DELETE /matching/:id
Header
Authorization: Session <session_id>
Response 200
{ ok: true }
---
Catálogo de errores (ms-matching)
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
1) SESSION_REQUIRED (401)
- Falta el header Authorization: Session <id>.
2) SESSION_INVALID (401)
- Sesion no existe, esta revocada o expirada.
3) INVALID_PAYLOAD (400)
- Payload invalido o formatos incorrectos.
4) MATCH_NOT_FOUND (404)
- No existe el analisis solicitado o no pertenece al usuario.
---
Validaciones por campo
- hojaVidaId: requerido
- trabajoId: requerido
- puntaje: requerido y numerico
---
Validaciones pendientes (por definir)
- rango valido de puntaje (ej. 0 a 1 o 0 a 100)
---
Recomendación para Frontend (uso de session_id)
- Guardar sessionId en memoria o localStorage.
- En cada request:
    Authorization: Session <session_id>
