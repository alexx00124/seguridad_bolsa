import express from 'express';
import scrapingController from './scrapingController.js';

const router = express.Router();


router.post('/iniciar', scrapingController.iniciarScraping.bind(scrapingController));

router.post('/sincronizar', scrapingController.sincronizarTrabajos.bind(scrapingController));

router.get('/validar/:profesion', scrapingController.validarProfesion.bind(scrapingController));

router.get('/profesiones', scrapingController.getProfesionesDisponibles.bind(scrapingController));

export default router;