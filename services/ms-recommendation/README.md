# ms-recommendation

Documentación ms-recommendation (para Frontend)

Base
- Servicio: ms-recommendation
- Requiere session_id por header
- Header: Authorization: Session <session_id>
---
Endpoints
1) Crear recomendacion
POST /recommendations
Header
Authorization: Session <session_id>
Body
{
  analisisCoincidenciaId: "uuid",
  planEstudio: "",
  recursos: {},
  duracionSemanas: 4
}
Response 201
{
  recommendation: {
    id: "uuid",
    usuarioId: "uuid",
    analisisCoincidenciaId: "uuid",
    planEstudio: "",
    recursos: {},
    duracionSemanas: 4,
    fechaCreacion: ""
  }
}
---
2) Listar mis recomendaciones
GET /recommendations/me
Header
Authorization: Session <session_id>
Response 200
{
  items: [
    {
      id: "uuid",
      usuarioId: "uuid",
      analisisCoincidenciaId: "uuid",
      planEstudio: "",
      recursos: {},
      duracionSemanas: 4,
      fechaCreacion: ""
    }
  ]
}
---
3) Obtener recomendacion por ID
GET /recommendations/:id
Header
Authorization: Session <session_id>
Response 200
{
  recommendation: {
    id: "uuid",
    usuarioId: "uuid",
    analisisCoincidenciaId: "uuid",
    planEstudio: "",
    recursos: {},
    duracionSemanas: 4,
    fechaCreacion: ""
  }
}
---
4) Actualizar recomendacion
PUT /recommendations/:id
Header
Authorization: Session <session_id>
Body
{
  analisisCoincidenciaId: "uuid",
  planEstudio: "",
  recursos: {},
  duracionSemanas: 4
}
Response 200
{
  recommendation: { ... }
}
---
5) Eliminar recomendacion
DELETE /recommendations/:id
Header
Authorization: Session <session_id>
Response 200
{ ok: true }
---
Catálogo de errores (ms-recommendation)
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
4) RECOMMENDATION_NOT_FOUND (404)
- No existe la recomendacion solicitada o no pertenece al usuario.
---
Validaciones por campo
- analisisCoincidenciaId: requerido
- planEstudio: requerido
- duracionSemanas: si viene, debe ser numerico
---
Validaciones pendientes (por definir)
- rango valido de duracionSemanas
- estructura esperada de recursos (json)
---
Recomendación para Frontend (uso de session_id)
- Guardar sessionId en memoria o localStorage.
- En cada request:
    Authorization: Session <session_id>
