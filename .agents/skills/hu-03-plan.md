---
name: hu-03-plan
description: Plan paso a paso para HU-03 analisis y mejora de CV con IA.
---

Plan por fases (sin API key de IA):

## Fase 0 - alcance y contratos
1. Definir alcance funcional HU-03 con modo "sin IA externa": analisis de CV interno y PDF, recomendaciones, ATS, no autoguardar.
2. Congelar contrato API v1 (request/response/errores) para evitar retrabajo cuando llegue la API key.
3. Definir criterios de aceptacion por fase (MVP ahora, IA avanzada despues).

## Fase 1 - MVP rule-based (implementable hoy)
1. Modelo de datos: entidad de analisis con resultado JSON, metricas, estado y fecha del ultimo analisis.
2. Servicio de analisis en ms-cv con reglas deterministicas:
   - extraccion estructurada (perfil, estudios, experiencia, habilidades, certificaciones)
   - validacion de campos faltantes/incompletos
   - score de completitud y calidad orientativo
3. Motor de recomendaciones por seccion (sin LLM): redaccion basica, estructura y acciones concretas.
4. Generacion de palabras clave ATS sugeridas por perfil academico y habilidades detectadas.
5. Limite de analisis por usuario (configurable) + auditoria de eventos relevantes.
6. Endpoints HU-03: crear analisis, consultar estado/resultado, ver ultimo, reanalizar, settings basicos.

## Fase 2 - frontend y experiencia de usuario
1. Panel en modulo CV con:
   - boton "Analizar CV"
   - estado de ejecucion
   - resumen de completitud/calidad
   - secciones que requieren mejora
   - lista ATS
2. Aplicacion manual de recomendaciones al borrador local (sin guardado automatico).
3. Re-ejecucion de analisis despues de cambios.
4. Manejo de errores claro y accionable.

## Fase 3 - hardening y cumplimiento
1. Seguridad: analisis solo sobre CV del usuario autenticado.
2. Privacidad: no exponer PII en logs ni errores, politicas de retencion.
3. Integracion con matching/recommendation mediante contrato estable.
4. QA funcional y tecnico + documentacion operativa.

## Fase 4 - activacion IA externa (cuando haya API key)
1. Implementar adapter IA detras de puerto (AiAnalysisPort), sin romper API existente.
2. Mantener fallback rule-based si la IA falla o supera limites.
3. Versionar prompts/modelo y medir calidad para mejora continua.

Nota: esta secuencia permite avanzar HU-03 sin bloquearse por credenciales y sin generar deuda innecesaria.

Documentos base de Fase 0:
- docs/cv/hu-03-base-0.md
- docs/cv/hu-03-contract-v1.md
