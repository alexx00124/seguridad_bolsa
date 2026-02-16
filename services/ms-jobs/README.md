# ms-jobs

Documentación ms-jobs (para Frontend)

Base
- Servicio: ms-jobs
- Lectura publica (GET) sin auth
- Escritura requiere session_id por header
- Header: Authorization: Session <session_id>
---
Endpoints
1) Listar trabajos
GET /jobs
Query params
- search (titulo/descripcion/empresa)
- empresa
- ubicacion
- modalidad (PRESENCIAL | REMOTO | HIBRIDO)
- fuente
- activo (true/false)
- salarioMin
- salarioMax
- page (default 1)
- limit (default 20)
- sortOrder (asc|desc)
Response 200
{
  items: [
    {
      id: uuid,
      titulo: "",
      descripcion: "",
      empresa: "",
      ubicacion: "",
      modalidad: "PRESENCIAL",
      salarioMin: 0,
      salarioMax: 0,
      requisitos: {},
      habilidadesClave: {},
      fuente: "",
      urlOriginal: "",
      scrapingId: uuid,
      activo: true,
      fechaCreacion: "",
      actualizadoEn: ""
    }
  ],
  pagination: { total: 0, page: 1, limit: 20 }
}
---
2) Obtener trabajo por ID
GET /jobs/:id
Response 200
{
  job: {
    id: uuid,
    titulo: "",
    descripcion: "",
    empresa: "",
    ubicacion: "",
    modalidad: "PRESENCIAL",
    salarioMin: 0,
    salarioMax: 0,
    requisitos: {},
    habilidadesClave: {},
    fuente: "",
    urlOriginal: "",
    scrapingId: uuid,
    activo: true,
    fechaCreacion: "",
    actualizadoEn: ""
  }
}
---
3) Crear trabajo
POST /jobs
Header
Authorization: Session <session_id>
Body
{
  titulo: "",
  descripcion: "",
  empresa: "",
  ubicacion: "",
  modalidad: "PRESENCIAL",
  salarioMin: 0,
  salarioMax: 0,
  requisitos: {},
  habilidadesClave: {},
  fuente: "",
  urlOriginal: "",
  scrapingId: uuid,
  activo: true
}
Response 201
{
  job: { ... }
}
---
4) Actualizar trabajo
PUT /jobs/:id
Header
Authorization: Session <session_id>
Body
{
  titulo: "",
  descripcion: "",
  empresa: "",
  ubicacion: "",
  modalidad: "PRESENCIAL",
  salarioMin: 0,
  salarioMax: 0,
  requisitos: {},
  habilidadesClave: {},
  fuente: "",
  urlOriginal: "",
  scrapingId: uuid,
  activo: true
}
Response 200
{
  job: { ... }
}
---
5) Eliminar trabajo
DELETE /jobs/:id
Header
Authorization: Session <session_id>
Response 200
{
  ok: true
}
---
Catálogo de errores (ms-jobs)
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
- Falta el header Authorization: Session <id> en endpoints de escritura.
2) SESSION_INVALID (401)
- Sesion no existe, esta revocada o expirada.
3) INVALID_PAYLOAD (400)
- Payload invalido o formatos incorrectos.
4) JOB_NOT_FOUND (404)
- No existe el trabajo solicitado.
---
Validaciones por campo
- titulo: requerido
- descripcion: requerido
- empresa: requerido
- modalidad: si viene, debe ser PRESENCIAL | REMOTO | HIBRIDO
- salarioMin/salarioMax: si vienen, deben ser numericos
---
Validaciones pendientes (por definir)
- rangos validos de salarioMin/salarioMax
- longitud minima/maxima de titulo y descripcion
- formato de requisitos/habilidadesClave (estructura JSON)
---
Recomendación para Frontend (uso de session_id)
- Guardar sessionId en memoria o localStorage.
- En cada request de escritura:
    Authorization: Session <session_id>
