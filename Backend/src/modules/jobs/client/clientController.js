
/**
    El archivo clientController.js implementa una clase ClientController que actúa como intermediario entre los endpoints
    de la API y los servicios de scraping y base de datos. Su función principal es recibir solicitudes del frontend,
    interactuar con el servicio de scraping para iniciar búsquedas de trabajos, y con la base de datos para obtener,
    filtrar y mostrar los trabajos scrapeados. Además, maneja el estado de la conexión con el servidor de scraping,
    permite la búsqueda de profesiones y proporciona estadísticas sobre los trabajos disponibles. 

 */

import { getScrapingService } from '../ws/websocket/scrapingServiceSingleton.js';   // mporta la función para obtener el servicio de scraping (singleton)
import { getDatabase } from '../ws/database/databaseService.js';    // Importa la función para obtener la conexión a la base de datos

class ClientController {
    constructor() {
        this.scrapingService = getScrapingService();    // Obtiene una instancia del servicio de scraping
        this.setupEventHandlers();  // Configura los manejadores de eventos para el servicio de scraping
    }

    // Configurar manejadores de eventos para notificar al frontend
    setupEventHandlers() {
        this.scrapingService.setCallbacks({
            onJobReceived: (jobData) => {
                console.log('📋 [CLIENT] Trabajo recibido:', jobData.title);   // Aquí se puede emitir un evento WebSocket al frontend si es necesario
                
            },
            onScrapingStarted: (message) => {
                console.log('🚀 [CLIENT] Scraping iniciado:', message.message); // Callback que se ejecuta cuando comienza el scraping.
            },
            onScrapingCompleted: () => {
                console.log('✅ [CLIENT] Scraping completado');     // Callback que se ejecuta cuando termina el scraping.
            },
            onError: (error) => {
                console.error('❌ [CLIENT] Error en scraping:', error.message);     // allback que se ejecuta cuando ocurre un error en el scraping.
            }
        });
    }

    // Iniciar scraping para una profesión (endpoint para el frontend)
    async iniciarScrapingProfesion(req, res) {
        try {
            const { profession, location, maxResults = 50 } = req.body;   // Extrae profession, location y maxResults del cuerpo de la solicitud

            if (!profession || typeof profession !== 'string' || profession.trim() === '') {
                return res.status(400).json({
                    success: false,
                    error: 'Profession is required and must be valid text',
                    code: 'INVALID_PROFESSION'
                });
            }

            const cleanProfession = profession.trim().toLowerCase();    // Limpia y convierte profession a minúsculas

            // Verificar estado de conexión antes de iniciar
            const connectionStatus = this.scrapingService.getConnectionStatus();
            if (!connectionStatus.connected) {
                return res.status(503).json({
                    success: false,
                    error: 'Scraping server not available',
                    code: 'SERVER_UNAVAILABLE',
                    connection_status: connectionStatus
                });
            }

            // Iniciar scraping de forma asíncrona
            const result = await this.scrapingService.iniciarScraping(cleanProfession);

            if (result.success) {
                res.json({
                    success: true,
                    message: `Scraping started for: ${cleanProfession}`,
                    data: {
                        profession: cleanProfession,
                        location: location || null,
                        maxResults: maxResults,
                        status: 'started'
                    },
                    timestamp: new Date().toISOString()
                });
            } else {
                res.status(500).json({
                    success: false,
                    error: result.message,
                    code: 'SCRAPING_FAILED'
                });
            }

        } catch (error) {
            console.error('❌ [CLIENT] Error starting scraping:', error);
            res.status(500).json({
                success: false,
                error: 'Internal server error',
                code: 'INTERNAL_ERROR',
                details: error.message
            });
        }
    }

    // Obtener estado actual del scraping
    async obtenerEstadoScraping(req, res) {
        try {
            const connectionStatus = this.scrapingService.getConnectionStatus();
            
            res.json({
                success: true,
                estado: {
                    conectado: connectionStatus.connected,
                    sincronizado: connectionStatus.synced,
                    ultima_sincronizacion: connectionStatus.lastSyncTime,
                    servidor_url: connectionStatus.serverUrl
                },
                timestamp: new Date().toISOString()
            });

        } catch (error) {
            console.error('❌ [CLIENT] Error obteniendo estado:', error);
            res.status(500).json({
                success: false,
                error: 'Error obteniendo estado del scraping',
                code: 'STATUS_ERROR'
            });
        }
    }

    // Obtener trabajos scrapeados desde la base de datos local con optimizaciones
    async obtenerTrabajos(req, res) {
        try {
            const { 
                search, 
                profession, 
                location, 
                company, 
                source,
                salary,
                experience,
                contractType,
                remote,
                page = 1, 
                limit = 20,
                sortBy = 'createdAt', 
                sortOrder = 'DESC' 
            } = req.query;
            
            // Validar parámetros
            const validLimit = Math.min(Math.max(parseInt(limit), 1), 100); // Valida y limita el número de resultados por página (1-100).
            const validPage = Math.max(parseInt(page), 1);  // Valida el número de página (mínimo 1)
            const validOffset = (validPage - 1) * validLimit;   // Calcula el offset para la paginación
            const validSortBy = ['createdAt', 'title', 'company', 'salary'].includes(sortBy) ? sortBy : 'createdAt';    // Valida el campo por el que se ordenará
            const validSortOrder = ['ASC', 'DESC'].includes(sortOrder.toUpperCase()) ? sortOrder.toUpperCase() : 'DESC';    // Valida el orden de clasificación (ASC/DESC)
            
            const database = await getDatabase();   // Conexion a BD
            let whereConditions = [];
            let params = [];

            // Construir condiciones WHERE dinámicamente
            if (search) {
                whereConditions.push('(title LIKE ? OR description LIKE ? OR company LIKE ?)');
                params.push(`%${search}%`, `%${search}%`, `%${search}%`);
            }
            if (profession) {
                whereConditions.push('queryUsed LIKE ?');
                params.push(`%${profession}%`);
            }
            if (location) {
                whereConditions.push('location LIKE ?');
                params.push(`%${location}%`);
            }
            if (company) {
                whereConditions.push('company LIKE ?');
                params.push(`%${company}%`);
            }
            if (source) {
                whereConditions.push('source = ?');
                params.push(source);
            }
            if (salary) {
                whereConditions.push('salary LIKE ?');
                params.push(`%${salary}%`);
            }
            if (experience) {
                whereConditions.push('description LIKE ?');
                params.push(`%${experience}%`);
            }
            if (contractType) {
                whereConditions.push('description LIKE ?');
                params.push(`%${contractType}%`);
            }
            if (remote) {
                whereConditions.push('(description LIKE ? OR location LIKE ?)');
                params.push('%remoto%', '%remote%');
            }

            const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';
            
            const [jobsResult, countResult] = await Promise.all([   // Ejecuta concurrentemente la consulta de trabajos y el conteo total
                database.all(
                    `SELECT id, title, company, description, location, salary, vacancies, url, source, queryUsed, createdAt 
                     FROM Job 
                     ${whereClause}
                     ORDER BY ${validSortBy} ${validSortOrder} 
                     LIMIT ? OFFSET ?`,
                    [...params, validLimit, validOffset]
                ),
                database.get(
                    `SELECT COUNT(*) as total FROM Job ${whereClause}`,
                    params
                )
            ]);
            
            const totalCount = countResult.total;
            const totalPages = Math.ceil(totalCount / validLimit);
            
            res.json({
                success: true,
                data: jobsResult,
                pagination: {
                    total: totalCount,
                    limit: validLimit,
                    page: validPage,
                    totalPages: totalPages,
                    hasMore: validPage < totalPages
                },
                filters: {
                    search,
                    profession,
                    location,
                    company,
                    source,
                    salary,
                    experience,
                    contractType,
                    remote
                },
                sorting: {
                    sortBy: validSortBy,
                    sortOrder: validSortOrder
                }
            });

        } catch (error) {
            console.error('❌ [CLIENT] Error getting jobs:', error);
            res.status(500).json({
                success: false,
                error: 'Error getting jobs',
                code: 'JOBS_ERROR',
                data: []
            });
        }
    }

    // Obtener profesiones disponibles
    async obtenerProfesionesDisponibles(req, res) {
        try {
            const database = await getDatabase();
            
            // Obtener profesiones únicas de los trabajos existentes
            const profesiones = await database.all(`
                SELECT DISTINCT queryUsed as name, COUNT(*) as jobCount
                FROM Job 
                WHERE queryUsed IS NOT NULL AND queryUsed != ''
                GROUP BY queryUsed
                ORDER BY jobCount DESC
            `);

            res.json({
                success: true,
                data: profesiones.map(p => ({
                    id: p.name.replace(/\s+/g, '_').toLowerCase(),
                    name: p.name,
                    category: 'General',
                    jobCount: p.jobCount
                })),
                total: profesiones.length
            });

        } catch (error) {
            console.error('❌ [CLIENT] Error getting professions:', error);
            res.status(500).json({
                success: false,
                error: 'Error getting available professions',
                code: 'PROFESSIONS_ERROR',
                data: []
            });
        }
    }

    // Búsqueda simple de profesiones para autocompletado
    async buscarProfesiones(req, res) {
        try {
            const { search } = req.body;
            
            if (!search || typeof search !== 'string') {
                return res.status(400).json({
                    success: false,
                    error: 'Search query is required',
                    data: []
                });
            }

            const database = await getDatabase();
            const profesiones = await database.all(`
                SELECT DISTINCT queryUsed as profession, COUNT(*) as count
                FROM Job 
                WHERE queryUsed IS NOT NULL 
                AND queryUsed != '' 
                AND queryUsed LIKE ?
                GROUP BY queryUsed
                ORDER BY count DESC
                LIMIT 8
            `, [`%${search}%`]);

            res.json({
                success: true,
                data: {
                    professions: profesiones.map(p => p.profession)
                }
            });

        } catch (error) {
            console.error('❌ [CLIENT] Error searching professions:', error);
            res.status(500).json({
                success: false,
                error: 'Error searching professions',
                data: []
            });
        }
    }

    // Filtrado de profesiones con estadísticas
    async filtrarProfesiones(req, res) {
        try {
            const { 
                search, 
                location, 
                company, 
                salary, 
                experience, 
                contractType, 
                remote,
                page = 1,
                limit = 20
            } = req.query;

            const validLimit = Math.min(Math.max(parseInt(limit), 1), 100);
            const validPage = Math.max(parseInt(page), 1);
            const validOffset = (validPage - 1) * validLimit;

            const database = await getDatabase();
            let whereConditions = ['queryUsed IS NOT NULL', 'queryUsed != ""'];
            let params = [];

            if (search) {
                whereConditions.push('queryUsed LIKE ?');
                params.push(`%${search}%`);
            }
            if (location) {
                whereConditions.push('location LIKE ?');
                params.push(`%${location}%`);
            }
            if (company) {
                whereConditions.push('company LIKE ?');
                params.push(`%${company}%`);
            }
            if (salary) {
                whereConditions.push('salary LIKE ?');
                params.push(`%${salary}%`);
            }
            if (experience) {
                whereConditions.push('description LIKE ?');
                params.push(`%${experience}%`);
            }
            if (contractType) {
                whereConditions.push('description LIKE ?');
                params.push(`%${contractType}%`);
            }
            if (remote) {
                whereConditions.push('(description LIKE ? OR location LIKE ?)');
                params.push('%remoto%', '%remote%');
            }

            const whereClause = `WHERE ${whereConditions.join(' AND ')}`;

            const [professionsResult, countResult] = await Promise.all([
                database.all(`
                    SELECT queryUsed as name, 
                           COUNT(*) as jobCount,
                           AVG(CASE WHEN salary IS NOT NULL AND salary != '' THEN 1 ELSE 0 END) as avgSalaryInfo
                    FROM Job 
                    ${whereClause}
                    GROUP BY queryUsed
                    ORDER BY jobCount DESC
                    LIMIT ? OFFSET ?
                `, [...params, validLimit, validOffset]),
                database.get(`
                    SELECT COUNT(DISTINCT queryUsed) as total 
                    FROM Job 
                    ${whereClause}
                `, params)
            ]);

            const totalCount = countResult.total;
            const totalPages = Math.ceil(totalCount / validLimit);

            res.json({
                success: true,
                data: professionsResult.map(p => ({
                    id: p.name.replace(/\s+/g, '_').toLowerCase(),
                    name: p.name,
                    category: 'General',
                    jobCount: p.jobCount,
                    avgSalaryInfo: Math.round(p.avgSalaryInfo * 100)
                })),
                pagination: {
                    total: totalCount,
                    limit: validLimit,
                    page: validPage,
                    totalPages: totalPages,
                    hasMore: validPage < totalPages
                },
                filters: {
                    search,
                    location,
                    company,
                    salary,
                    experience,
                    contractType,
                    remote
                }
            });

        } catch (error) {
            console.error('❌ [CLIENT] Error filtering professions:', error);
            res.status(500).json({
                success: false,
                error: 'Error filtering professions',
                data: []
            });
        }
    }

    // Obtener estadísticas de trabajos
    async obtenerEstadisticasTrabajos(req, res) {
        try {
            const database = await getDatabase();
            
            const [totalJobs, newJobsToday, topProfessions, topLocations] = await Promise.all([
                database.get('SELECT COUNT(*) as total FROM Job'),
                database.get(`
                    SELECT COUNT(*) as total 
                    FROM Job 
                    WHERE DATE(createdAt) = DATE('now')
                `),
                database.all(`
                    SELECT queryUsed as name, COUNT(*) as count
                    FROM Job 
                    WHERE queryUsed IS NOT NULL AND queryUsed != ''
                    GROUP BY queryUsed
                    ORDER BY count DESC
                    LIMIT 5
                `),
                database.all(`
                    SELECT location as name, COUNT(*) as count
                    FROM Job 
                    WHERE location IS NOT NULL AND location != ''
                    GROUP BY location
                    ORDER BY count DESC
                    LIMIT 5
                `)
            ]);

            res.json({
                success: true,
                data: {
                    totalJobs: totalJobs.total,
                    newJobsToday: newJobsToday.total,
                    topProfessions: topProfessions,
                    topLocations: topLocations
                }
            });

        } catch (error) {
            console.error('❌ [CLIENT] Error getting job stats:', error);
            res.status(500).json({
                success: false,
                error: 'Error getting job statistics',
                data: null
            });
        }
    }

    // Obtener estado de conexión
    async obtenerEstadoConexion(req, res) {
        try {
            const connectionStatus = this.scrapingService.getConnectionStatus();
            
            res.json({
                success: true,
                data: {
                    isConnected: connectionStatus.connected,
                    lastUpdate: connectionStatus.lastSyncTime,
                    scrapingStatus: connectionStatus.connected ? 'active' : 'inactive',
                    pendingJobs: 0 // Placeholder - could be implemented based on actual pending jobs
                }
            });

        } catch (error) {
            console.error('❌ [CLIENT] Error getting connection status:', error);
            res.status(500).json({
                success: false,
                error: 'Error getting connection status',
                data: null
            });
        }
    }

    // Forzar sincronización con el servidor de scraping
    async forzarSincronizacion(req, res) {
        try {
            await this.scrapingService.forceSync();
            
            res.json({
                success: true,
                message: 'Sincronización forzada iniciada',
                timestamp: new Date().toISOString()
            });

        } catch (error) {
            console.error('❌ [CLIENT] Error forzando sincronización:', error);
            res.status(500).json({
                success: false,
                error: 'Error al forzar sincronización',
                code: 'SYNC_ERROR'
            });
        }
    }
}

export default new ClientController();