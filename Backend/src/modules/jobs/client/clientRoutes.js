import express from 'express';
import clientController from './clientController.js';

const router = express.Router();

// ===== ENDPOINTS PARA PROFESIONES =====

/**
 * GET /professions
 * Obtener lista de profesiones disponibles
 */
router.get('/professions', (req, res) => {
    clientController.obtenerProfesionesDisponibles(req, res);
});

/**
 * POST /professions/search
 * Búsqueda simple de profesiones para autocompletado
 * Body: { search: string }
 */
router.post('/professions/search', (req, res) => {
    clientController.buscarProfesiones(req, res);
});

/**
 * GET /professions/filter
 * Filtrado de profesiones con estadísticas
 * Query params: search?, location?, company?, salary?, experience?, contractType?, remote?, page?, limit?
 */
router.get('/professions/filter', (req, res) => {
    clientController.filtrarProfesiones(req, res);
});

// ===== ENDPOINTS PARA TRABAJOS =====

/**
 * GET /
 * Obtener lista de trabajos con filtros completos
 * Query params: search?, profession?, location?, company?, source?, salary?, experience?, contractType?, remote?, page?, limit?
 */
router.get('/', (req, res) => {
    clientController.obtenerTrabajos(req, res);
});

/**
 * GET /stats
 * Obtener estadísticas de trabajos
 */
router.get('/stats', (req, res) => {
    clientController.obtenerEstadisticasTrabajos(req, res);
});

/**
 * GET /connection-status
 * Obtener estado de conexión
 */
router.get('/connection-status', (req, res) => {
    clientController.obtenerEstadoConexion(req, res);
});

// ===== ENDPOINTS PARA SCRAPING EN TIEMPO REAL =====

/**
 * POST /scraping/start
 * Iniciar proceso de scraping
 * Body: { profession: string, location?: string, maxResults?: number }
 */
router.post('/scraping/start', (req, res) => {
    clientController.iniciarScrapingProfesion(req, res);
});

export default router;