# ApiGateway

Documentación ApiGateway (para Frontend)

Base
- Punto unico de entrada
- Reenvia requests a microservicios
- Mantiene header: Authorization: Session <session_id>

Servicios (env)
- MS_AUTH_URL (default http://localhost:6001)
- MS_CV_URL (default http://localhost:6002)
- MS_JOBS_URL (default http://localhost:6003)
- MS_MATCHING_URL (default http://localhost:6004)
- MS_RECOMMENDATION_URL (default http://localhost:6005)
- MS_SCRAPING_URL (default http://localhost:6006)

Seguridad HTTPS
- ENFORCE_HTTPS (default: true en production, false en development)
- TRUST_PROXY (default: false)
- Si ENFORCE_HTTPS=true:
  - requests HTTPS reciben header HSTS
  - requests HTTP GET/HEAD son redirigidas con 308 a HTTPS
  - requests HTTP no seguras para otros metodos retornan INSECURE_TRANSPORT (403)

Rutas expuestas
- /auth/* -> ms-auth
- /cv/* -> ms-cv
- /jobs/* -> ms-jobs
- /matching/* -> ms-matching
- /recommendations/* -> ms-recommendation
- /scraping/* -> ms-scraping

Health
- GET /health

Errores del gateway
- INSECURE_TRANSPORT (403): el endpoint requiere HTTPS
- ROUTE_NOT_FOUND (404): ruta inexistente en gateway
- UPSTREAM_UNAVAILABLE (502): fallo al comunicar con el microservicio
