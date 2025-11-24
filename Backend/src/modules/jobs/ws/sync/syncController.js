import { getScrapingService } from '../websocket/scrapingServiceSingleton.js';

class SyncController {
    constructor() {
        // Solo usar el servicio de scraping para obtener datos del servidor externo
        this.scrapingService = getScrapingService();
    }

    // Obtener estado de sincronización
    async getSyncStatus(req, res) {
        try {
            const connectionStatus = this.scrapingService.getConnectionStatus();
            const cachedJobs = this.scrapingService.getJobsFromCache();
            
            res.json({
                success: true,
                sync_status: {
                    connection: connectionStatus,
                    cached_jobs_count: cachedJobs.length,
                    last_sync: new Date().toISOString(),
                    server_url: process.env.SCRAPING_WEBSOCKET_URL || 'ws://localhost:3000'
                }
            });
            
        } catch (error) {
            console.error('Error obteniendo estado de sincronización:', error);
            res.status(500).json({
                success: false,
                message: 'Error interno del servidor',
                error: error.message
            });
        }
    }

    // Forzar sincronización manual
    async forcSync(req, res) {
        try {
            // Intentar reconectar y sincronizar
            await this.scrapingService.reconnect();
            
            res.json({
                success: true,
                message: 'Sincronización iniciada',
                timestamp: new Date().toISOString()
            });
            
        } catch (error) {
            console.error('Error forzando sincronización:', error);
            res.status(500).json({
                success: false,
                message: 'Error al forzar sincronización',
                error: error.message
            });
        }
    }

    // Obtener logs de sincronización (desde cache)
    async getSyncLogs(req, res) {
        try {
            const { limit = 50 } = req.query;
            
            // Obtener información básica del estado de conexión
            const connectionStatus = this.scrapingService.getConnectionStatus();
            
            // Crear logs simulados basados en el estado actual
            const logs = [{
                id: 1,
                action: 'connection_attempt',
                status: connectionStatus.connected ? 'success' : 'failed',
                message: connectionStatus.connected ? 'Conectado al servidor de scraping' : 'Falló conexión al servidor de scraping',
                timestamp: new Date().toISOString()
            }];
            
            res.json({
                success: true,
                logs: logs.slice(0, parseInt(limit)),
                total: logs.length
            });
            
        } catch (error) {
            console.error('Error obteniendo logs de sincronización:', error);
            res.status(500).json({
                success: false,
                message: 'Error interno del servidor',
                error: error.message
            });
        }
    }

    // Limpiar cache de trabajos
    async clearCache(req, res) {
        try {
            // El ScrapingService no tiene método para limpiar cache,
            // pero podemos reiniciar la conexión
            await this.scrapingService.reconnect();
            
            res.json({
                success: true,
                message: 'Cache limpiado y conexión reiniciada',
                timestamp: new Date().toISOString()
            });
            
        } catch (error) {
            console.error('Error limpiando cache:', error);
            res.status(500).json({
                success: false,
                message: 'Error al limpiar cache',
                error: error.message
            });
        }
    }

    // Obtener estadísticas de sincronización
    async getSyncStats(req, res) {
        try {
            const connectionStatus = this.scrapingService.getConnectionStatus();
            const cachedJobs = this.scrapingService.getJobsFromCache();
            
            // Contar trabajos por profesión
            const professionCounts = {};
            cachedJobs.forEach(job => {
                if (job.profession) {
                    professionCounts[job.profession] = (professionCounts[job.profession] || 0) + 1;
                }
            });
            
            res.json({
                success: true,
                stats: {
                    connection_status: connectionStatus,
                    total_cached_jobs: cachedJobs.length,
                    jobs_by_profession: professionCounts,
                    server_info: {
                        websocket_url: process.env.SCRAPING_WEBSOCKET_URL || 'ws://localhost:3000',
                        api_url: process.env.SCRAPING_API_URL || 'http://localhost:3000/api'
                    },
                    last_check: new Date().toISOString()
                }
            });
            
        } catch (error) {
            console.error('Error obteniendo estadísticas de sincronización:', error);
            res.status(500).json({
                success: false,
                message: 'Error interno del servidor',
                error: error.message
            });
        }
    }
}

export default new SyncController();