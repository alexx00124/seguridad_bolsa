# ms-cv

Documentación ms-cv (para Frontend)

Base
- Servicio: ms-cv
- Requiere session_id por header
- Header: Authorization: Session <session_id>
- Sin JWT, sin cookies
---
Endpoints
1) Obtener mi hoja de vida
GET /cv/me
Header
Authorization: Session <session_id>
Response 200
{
  cv: {
    id: uuid,
    usuarioId: uuid,
    primerNombre: "",
    segundoNombre: "",
    primerApellido: "",
    segundoApellido: "",
    estado: "BORRADOR",
    visibleEmpresas: false,
    activa: true,
    datosSensibles: {
      tipoDocumento: "CC",
      numeroDocumento: ""
    },
    tituloProfesional: "",
    resumenProfesional: "",
    telefono: "",
    emailContacto: "",
    pais: "",
    ciudad: "",
    portafolio: "",
    aniosExperiencia: 0,
    nivelEducativo: "",
    habilidades: "",
    habilidadesBlandas: "",
    experiencia: "",
    educacion: "",
    certificaciones: "",
    proyectos: ""
  }
}
---
2) Crear o actualizar hoja de vida
PUT /cv
Header
Authorization: Session <session_id>
Body
{
  tituloProfesional: "",
  resumenProfesional: "",
  telefono: "",
  emailContacto: "",
  primerNombre: "",
  segundoNombre: "",
  primerApellido: "",
  segundoApellido: "",
  tipoDocumento: "CC",
  numeroDocumento: "",
  pais: "",
  ciudad: "",
  portafolio: "",
  aniosExperiencia: 0,
  nivelEducativo: "",
  habilidades: "",
  habilidadesBlandas: "",
  experiencia: "",
  educacion: "",
  certificaciones: "",
  proyectos: ""
}
Response 200
{
  cv: {
    id: uuid,
    usuarioId: uuid,
    primerNombre: "",
    segundoNombre: "",
    primerApellido: "",
    segundoApellido: "",
    estado: "BORRADOR",
    visibleEmpresas: false,
    activa: true,
    datosSensibles: {
      tipoDocumento: "CC",
      numeroDocumento: ""
    },
    tituloProfesional: "",
    resumenProfesional: "",
    telefono: "",
    emailContacto: "",
    pais: "",
    ciudad: "",
    portafolio: "",
    aniosExperiencia: 0,
    nivelEducativo: "",
    habilidades: "",
    habilidadesBlandas: "",
    experiencia: "",
    educacion: "",
    certificaciones: "",
    proyectos: ""
  }
}
---
3) Eliminar mi hoja de vida
DELETE /cv
Header
Authorization: Session <session_id>
Response 200
{
  ok: true
}
---
4) Cambiar estado de mi hoja de vida
PATCH /cv/estado
Header
Authorization: Session <session_id>
Body
{
  estado: "BORRADOR" | "LISTA"
}
Response 200
{
  cv: { ... }
}
---
5) Cambiar visibilidad para empresas
PATCH /cv/visibilidad
Header
Authorization: Session <session_id>
Body
{
  visibleEmpresas: true | false
}
Response 200
{
  cv: { ... }
}
---
Catálogo de errores (ms-cv)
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
- Sesión no existe, está revocada o expirada.
3) INVALID_PAYLOAD (400)
- Payload inválido o formatos incorrectos (ej. emailContacto).
4) CV_NOT_FOUND (404)
- No existe hoja de vida para el usuario.
5) CV_NOT_READY (422)
- La hoja de vida no cumple los requisitos para LISTA.
---
Validaciones por campo
- emailContacto: si viene, debe ser formato válido
- aniosExperiencia: si viene, debe ser numérico
---
Validaciones al marcar LISTA
- Debe incluir emailContacto o telefono
- pais y ciudad
- resumenProfesional
- experiencia o educacion
---
Validaciones pendientes (por definir)
- longitud mínima y máxima de telefono
- formato de telefono (prefijo país, signos permitidos)
- longitud mínima y máxima de tituloProfesional
- longitud mínima y máxima de resumenProfesional
---
Recomendación para Frontend (uso de session_id)
- Guardar sessionId en memoria o localStorage.
- En cada request al Gateway:
    Authorization: Session <session_id>
