import { getScrapingService } from '../websocket/scrapingServiceSingleton.js';
import { getDatabaseStats, getDatabase } from '../database/databaseService.js';

class JobsController {
    constructor() {
        // Solo usar el servicio de scraping para obtener datos del servidor externo
        this.scrapingService = getScrapingService();
    }

    // Obtener todos los trabajos desde la base de datos local
    async getAllJobs(req, res) {
        try {
            const { profession, limit = 50, offset = 0 } = req.query;
            
            const database = await getDatabase();
            let jobs = [];
            
            if (profession) {
                // Obtener trabajos de una profesión específica
                jobs = await database.all(
                    'SELECT * FROM Job WHERE queryUsed LIKE ? ORDER BY createdAt DESC LIMIT ? OFFSET ?',
                    [`%${profession}%`, parseInt(limit), parseInt(offset)]
                );
            } else {
                // Obtener todos los trabajos
                jobs = await database.all(
                    'SELECT * FROM Job ORDER BY createdAt DESC LIMIT ? OFFSET ?',
                    [parseInt(limit), parseInt(offset)]
                );
            }
            
            res.json({
                success: true,
                jobs: jobs,
                count: jobs.length,
                pagination: {
                    limit: parseInt(limit),
                    offset: parseInt(offset)
                }
            });
        } catch (error) {
            console.error('❌ Error obteniendo trabajos:', error.message);
            res.status(500).json({
                success: false,
                error: error.message,
                jobs: []
            });
        }
    }

    // Obtener trabajos por profesión
    async getJobsByProfession(req, res) {
        try {
            const { profession } = req.params;
            const { limit = 50, offset = 0 } = req.query;
            
            const database = await getDatabase();
            const jobs = await database.all(
                'SELECT * FROM Job WHERE queryUsed LIKE ? ORDER BY createdAt DESC LIMIT ? OFFSET ?',
                [`%${profession}%`, parseInt(limit), parseInt(offset)]
            );
            
            res.json({
                success: true,
                profession: profession,
                jobs: jobs,
                count: jobs.length
            });
        } catch (error) {
            console.error('❌ Error obteniendo trabajos por profesión:', error.message);
            res.status(500).json({
                success: false,
                error: error.message,
                jobs: []
            });
        }
    }

    // Obtener estadísticas de trabajos
    async getJobsStats(req, res) {
        try {
            const stats = await getDatabaseStats();
            
            res.json({
                success: true,
                stats: stats
            });
        } catch (error) {
            console.error('❌ Error obteniendo estadísticas:', error.message);
            res.status(500).json({
                success: false,
                error: error.message,
                stats: null
            });
        }
    }

    // Buscar trabajos
    async searchJobs(req, res) {
        try {
            const { query, limit = 50, offset = 0 } = req.query;
            
            if (!query) {
                return res.status(400).json({
                    success: false,
                    error: 'Query de búsqueda requerido',
                    jobs: []
                });
            }
            
            const database = await getDatabase();
            const jobs = await database.all(`
                SELECT * FROM Job 
                WHERE title LIKE ? OR description LIKE ? OR company LIKE ?
                ORDER BY createdAt DESC 
                LIMIT ? OFFSET ?
            `, [
                `%${query}%`, `%${query}%`, `%${query}%`,
                parseInt(limit), parseInt(offset)
            ]);
            
            res.json({
                success: true,
                query: query,
                jobs: jobs,
                count: jobs.length
            });
        } catch (error) {
            console.error('❌ Error buscando trabajos:', error.message);
            res.status(500).json({
                success: false,
                error: error.message,
                jobs: []
            });
        }
    }
}

export default new JobsController();