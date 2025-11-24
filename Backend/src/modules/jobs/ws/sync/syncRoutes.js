import express from 'express';
import syncController from './syncController.js';

const router = express.Router();

// Obtener estado de sincronización
router.get('/status', syncController.getSyncStatus.bind(syncController));

// Obtener estadísticas de sincronización
router.get('/stats', syncController.getSyncStats.bind(syncController));

// Forzar sincronización manual
router.post('/force', syncController.forcSync.bind(syncController));

// Obtener logs de sincronización
router.get('/logs', syncController.getSyncLogs.bind(syncController));

// Limpiar cache de trabajos
router.post('/clear-cache', syncController.clearCache.bind(syncController));

export default router;