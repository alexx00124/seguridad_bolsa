import { getScrapingService } from './scrapingServiceSingleton.js';

class ScrapingController {
    constructor() {
        this.scrapingService = getScrapingService();
        this.setupEventHandlers();
    }

    // Configurar manejadores de eventos del servicio
    setupEventHandlers() {
        this.scrapingService.setCallbacks({
            onJobReceived: (jobData) => {
                console.log('📋 Trabajo recibido y guardado:', jobData.title);
                // Aquí puedes emitir eventos a WebSocket del frontend si es necesario
            },
            onScrapingStarted: (message) => {
                console.log('🚀 Scraping iniciado:', message.message);
            },
            onScrapingCompleted: () => {
                console.log('✅ Scraping completado');
            },
            onError: (error) => {
                console.error('❌ Error en scraping:', error.message);
            }
        });
    }

    // Iniciar scraping para una profesión
    async iniciarScraping(req, res) {
        try {
            const { profesion } = req.body;

            if (!profesion) {
                return res.status(400).json({
                    success: false,
                    error: 'Profesión requerida'
                });
            }

            // Iniciar scraping de forma asíncrona
            this.scrapingService.iniciarScraping(profesion)
                .then((result) => {
                    console.log(`✅ Scraping completado para: ${profesion}`);
                    // Aquí puedes notificar al frontend que terminó
                })
                .catch((error) => {
                    console.error(`❌ Error en scraping para ${profesion}:`, error);
                });

            // Responder inmediatamente que se inició el proceso
            res.json({
                success: true,
                message: 'Scraping iniciado',
                profesion: profesion,
                status: 'started'
            });

        } catch (error) {
            console.error('❌ Error iniciando scraping:', error);
            res.status(500).json({
                success: false,
                error: error.message
            });
        }
    }

    // Sincronizar trabajos desde el servidor de scraping
    async sincronizarTrabajos(req, res) {
        try {
            const { profesion } = req.body;

            if (!profesion) {
                return res.status(400).json({
                    success: false,
                    error: 'Profesión requerida'
                });
            }

            const trabajos = await this.scrapingService.sincronizarTrabajos(profesion);

            res.json({
                success: true,
                message: 'Sincronización completada',
                profesion: profesion,
                trabajos_sincronizados: trabajos.length,
                trabajos: trabajos
            });

        } catch (error) {
            console.error('❌ Error sincronizando trabajos:', error);
            res.status(500).json({
                success: false,
                error: error.message
            });
        }
    }

    // Validar profesiones disponibles
    async validarProfesion(req, res) {
        try {
            const { profesion } = req.params;

            if (!profesion) {
                return res.status(400).json({
                    success: false,
                    error: 'Profesión requerida'
                });
            }

            const isValid = await this.scrapingService.validateProfession(profesion);

            res.json({
                success: true,
                profesion: profesion,
                is_valid: isValid,
                message: isValid ? 'Profesión válida' : 'Profesión no permitida'
            });

        } catch (error) {
            console.error('❌ Error validando profesión:', error);
            res.status(500).json({
                success: false,
                error: error.message
            });
        }
    }

    // Obtener lista de profesiones disponibles
    async getProfesionesDisponibles(req, res) {
        try {
            const response = await fetch('http://localhost:3000/api/professions');
            const data = await response.json();

            res.json({
                success: true,
                professions: data.professions || [],
                total: data.professions ? data.professions.length : 0
            });

        } catch (error) {
            console.error('❌ Error obteniendo profesiones:', error);
            res.status(500).json({
                success: false,
                error: 'Error conectando con servidor de scraping'
            });
        }
    }

    // Cerrar conexiones al destruir el controlador
    destroy() {
        this.scrapingService.disconnect();
        this.scrapingService.closeDatabase();
    }
}

export default new ScrapingController();