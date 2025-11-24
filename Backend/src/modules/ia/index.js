import { Router } from 'express';
import curriculumProcessorRoutes from './curriculum-processor/routes.js';

const router = Router();

// ==================== RUTAS DE PROCESAMIENTO DE CURRICULUM ====================
router.use('/curriculum-processor', curriculumProcessorRoutes);

// ==================== FUTURAS IAs ====================
// Aquí se pueden agregar más módulos de IA:
// router.use('/job-matcher', jobMatcherRoutes);
// router.use('/skill-analyzer', skillAnalyzerRoutes);
// router.use('/resume-optimizer', resumeOptimizerRoutes);

export default router;