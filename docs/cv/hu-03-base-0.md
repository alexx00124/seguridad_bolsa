# HU-03 - Base 0 (alcance y contratos)

## Objetivo
Definir una base estable para HU-03 que permita avanzar sin API key de IA externa, manteniendo compatibilidad futura con un adapter IA.

## Decision de alcance
- Se implementa primero un analisis rule-based dentro de `ms-cv`.
- No se bloquea el sprint por credenciales externas.
- El contrato API se versiona desde ahora (`v1`) y se mantiene estable.
- No se modifica automaticamente la hoja de vida.

## Entregables de Base 0
1. Alcance funcional por fases (MVP y evolucion).
2. Contrato API v1 para analisis de CV.
3. Modelo de errores estandar para frontend.
4. Criterios HU-03 mapeados por fase.

## Criterios HU-03 por fase

### Fase 1 (MVP sin IA externa)
- Incluidos: `1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 17, 21, 23, 24, 25`.
- Alcance de calidad: orientativo, no contractual.

### Fase 2 (hardening y politicas)
- Incluidos: `16, 18, 19, 20, 22`.
- Enfasis: cuotas avanzadas, privacidad reforzada, integracion con matching/recommendation.

## Supuestos tecnicos
- Gateway actual enruta `/cv/*` hacia `ms-cv`.
- La autenticacion se resuelve por sesion y ownership del CV.
- El frontend consume contrato estable y no depende de proveedor IA especifico.

## Fuera de alcance en Base 0
- Generacion de texto libre por LLM.
- Autoedicion de CV.
- Dependencia obligatoria de proveedor IA externo.

## Regla de compatibilidad
Cuando se habilite IA externa, debe entrar por un puerto interno (ejemplo: `AiAnalysisPort`) sin cambiar rutas ni payload de `v1`.

## Referencias
- Plan HU-03: `.agents/skills/hu-03-plan.md`
- Contrato API v1: `docs/cv/hu-03-contract-v1.md`
