import express from 'express';
import rateLimit from 'express-rate-limit';
import { authenticateToken } from '../../../middleware/auth.js';
import { CurriculumProcessorController } from './controller.js';

const router = express.Router();

// Rate limiting específico para IA
const aiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutos
    max: 5, // máximo 5 solicitudes por ventana de tiempo
    message: {
        error: 'Demasiadas solicitudes de procesamiento de IA. Intenta de nuevo en 15 minutos.'
    },
    standardHeaders: true,
    legacyHeaders: false,
});


router.post('/process', 
    authenticateToken,
    aiLimiter,
    CurriculumProcessorController.processPDF
);

export default router;