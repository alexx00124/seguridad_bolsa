# HU-03 - Contrato API de analisis CV (v1)

## Objetivo
Definir un contrato unico y estable para iniciar, consultar y re-ejecutar analisis de hoja de vida sin auto-guardar cambios.

## Endpoints v1

### 1) Crear analisis
`POST /cv/analysis`

Request minimo:
```json
{
  "source": "internal",
  "forceReanalyze": false
}
```

Reglas:
- `source`: `internal` o `pdf`.
- Si `source = pdf`, debe existir PDF del usuario en el sistema.
- Solo analiza CV del usuario autenticado.

Response (`202`):
```json
{
  "analysisId": "uuid",
  "status": "queued",
  "requestedAt": "2026-02-24T20:00:00.000Z"
}
```

### 2) Consultar analisis por id
`GET /cv/analysis/:analysisId`

Response (`200`, completado):
```json
{
  "analysisId": "uuid",
  "status": "completed",
  "createdAt": "2026-02-24T20:00:00.000Z",
  "completedAt": "2026-02-24T20:00:04.000Z",
  "summary": {
    "completenessScore": 78,
    "qualityScore": 72,
    "overallLabel": "bueno_mejorable"
  },
  "sections": [
    {
      "section": "professionalProfile",
      "score": 65,
      "missing": ["logros_medibles"],
      "issues": ["texto_generico"],
      "recommendations": [
        {
          "priority": "high",
          "title": "Mejorar perfil profesional",
          "action": "Agregar impacto medible en 2-3 lineas"
        }
      ]
    }
  ],
  "ats": {
    "presentKeywords": ["react", "node.js"],
    "missingKeywords": ["testing", "typescript"],
    "suggestedKeywords": ["api rest", "git", "scrum"]
  }
}
```

Response (`200`, en proceso):
```json
{
  "analysisId": "uuid",
  "status": "processing",
  "createdAt": "2026-02-24T20:00:00.000Z"
}
```

### 3) Consultar ultimo analisis
`GET /cv/analysis/latest?source=internal`

Response (`200`):
```json
{
  "exists": true,
  "analysisId": "uuid",
  "status": "completed",
  "completedAt": "2026-02-24T20:00:04.000Z",
  "summary": {
    "completenessScore": 78,
    "qualityScore": 72
  }
}
```

### 4) Re-ejecutar analisis
`POST /cv/analysis/:analysisId/rerun`

Response (`202`):
```json
{
  "analysisId": "new-uuid",
  "status": "queued",
  "requestedAt": "2026-02-24T20:05:00.000Z"
}
```

### 5) Historial de analisis
`GET /cv/analysis/history?source=internal&page=1&limit=5`

Response (`200`):
```json
{
  "items": [
    {
      "analysisId": "uuid",
      "source": "internal",
      "status": "completed",
      "createdAt": "2026-02-24T20:00:00.000Z",
      "completedAt": "2026-02-24T20:00:04.000Z",
      "summary": {
        "completenessScore": 78,
        "qualityScore": 72,
        "overallLabel": "bueno_mejorable"
      }
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 5,
    "total": 12,
    "totalPages": 3
  }
}
```

### 6) Ver limites del usuario
`GET /cv/analysis/limits/me`

Response (`200`):
```json
{
  "dailyLimit": 5,
  "used": 1,
  "remaining": 4,
  "resetAt": "2026-02-25T00:00:00.000Z"
}
```

## Modelo de error estandar
Todas las respuestas de error siguen esta forma:

```json
{
  "error": {
    "code": "CV_ANALYSIS_LIMIT_EXCEEDED",
    "message": "Se alcanzo el limite diario de analisis.",
    "details": {},
    "traceId": "req-123"
  }
}
```

Codigos iniciales:
- `CV_ANALYSIS_LIMIT_EXCEEDED`
- `CV_ANALYSIS_NOT_FOUND`
- `CV_PDF_NOT_FOUND`
- `CV_ANALYSIS_INVALID_SOURCE`
- `CV_ANALYSIS_IN_PROGRESS`
- `CV_ANALYSIS_FAILED`
- `UNAUTHORIZED`
- `FORBIDDEN`

## Reglas funcionales del contrato
- El analisis es informativo y orientativo.
- No hay auto-aplicacion de recomendaciones al CV.
- El usuario decide si aplica cambios manualmente.
- Se registra fecha y resultado del ultimo analisis.
- Se permite re-analizar despues de cambios.

## Compatibilidad futura con IA externa
- Este contrato no cambia al habilitar proveedor IA.
- El backend puede usar adapter interno (`AiAnalysisPort`) o fallback rule-based.
- Cualquier nuevo campo debe agregarse de forma backward compatible.
