import WebSocket from 'ws';
import { insertSyncData, getDatabaseStats, insertSingleJob } from '../database/databaseService.js';

class ScrapingService {
    constructor() {
        this.ws = null;
        this.isConnected = false;
        this.scrapingServerUrl = process.env.SCRAPING_WEBSOCKET_URL || 'ws://localhost:3000';
        this.apiServerUrl = process.env.SCRAPING_API_URL || 'http://localhost:3000/api';

        // Estado de sincronización
        this.isSynced = false;
        this.lastSyncTime = new Date(0); // Empezar desde el inicio para sincronización completa

        // Callbacks para eventos
        this.onJobReceived = null;
        this.onScrapingStarted = null;
        this.onScrapingCompleted = null;
        this.onError = null;

        // Intentar conectar una sola vez al inicio
        this.initializeConnection();
    }

    // Inicialización simple - un solo intento
    async initializeConnection() {
        try {
            console.log('🔄 Conectando al servidor de scraping...');
            await this.connectToScrapingServer();
            await this.syncAllData();
        } catch (error) {
            console.log('❌ No se pudo conectar al servidor de scraping');
        }
    }

    // Conectar al WebSocket del servidor de scraping - sin reintentos
    connectToScrapingServer() {
        return new Promise((resolve, reject) => {
            try {
                this.ws = new WebSocket(this.scrapingServerUrl);

                this.ws.on('open', () => {
                    console.log('🔌 WebSocket conectado');
                    this.isConnected = true;
                    resolve();
                });

                this.ws.on('message', (data) => {
                    this.handleMessage(data);
                });

                this.ws.on('close', () => {
                    console.log('🔌 WebSocket desconectado');
                    this.isConnected = false;
                });

                this.ws.on('error', (error) => {
                    console.log('❌ Error WebSocket:', error.message);
                    this.isConnected = false;
                    reject(error);
                });

            } catch (error) {
                console.log('❌ Error creando WebSocket:', error.message);
                reject(error);
            }
        });
    }

    // Manejar mensajes del WebSocket
    handleMessage(data) {
        try {
            const message = JSON.parse(data.toString());

            if (message.type === 'sync_data') {
                this.processSyncData(message.data);
            } else if (message.type === 'job_scraped') {
                if (this.onJobReceived) {
                    this.onJobReceived(message.data);
                }
            } else if (message.type === 'job_data') {
                // Nuevo: manejar trabajos individuales en tiempo real
                this.processJobData(message.data);
            } else if (message.type === 'scraping_started') {
                if (this.onScrapingStarted) {
                    this.onScrapingStarted(message.data || {});
                }
            } else if (message.type === 'scraping_completed') {
                if (this.onScrapingCompleted) {
                    this.onScrapingCompleted(message.data || {});
                }
            } else if (message.type === 'error') {
                console.log('❌ Error del servidor:', message.message || message.data);
                if (message.message === 'Tipo de mensaje no reconocido' || message.data === 'Tipo de mensaje no reconocido') {
                    console.log('🔄 Intentando con diferentes tipos de mensaje...');
                    // Aquí podríamos implementar lógica para probar otros tipos de mensaje
                }
            } else {
                console.log('❓ Tipo de mensaje desconocido:', message.type);
            }
        } catch (error) {
            console.error('❌ Error procesando mensaje:', error.message);
        }
    }

    // Procesar trabajo individual recibido en tiempo real
    async processJobData(jobData) {
        try {
            const result = await insertSingleJob(jobData);
            if (result.success) {
                console.log('✅ Trabajo sincronizado:', jobData.title);
                // Notificar a callbacks si están configurados
                if (this.onJobReceived) {
                    this.onJobReceived(jobData);
                }
            }
        } catch (error) {
            console.error('❌ Error procesando trabajo individual:', error.message);
        }
    }

    // Procesar datos de sincronización recibidos
    async processSyncData(syncData) {
        try {
            await insertSyncData(syncData);
            this.lastSyncTime = new Date();
            this.isSynced = true;
        } catch (error) {
            console.error('❌ Error en sincronización:', error.message);
        }
    }

    // Sincronizar todos los datos desde el servidor
    async syncAllData() {
        if (!this.isConnected) {
            throw new Error('No conectado al servidor de scraping');
        }

        try {
            console.log('🔄 Sincronizando datos...');

            // Probar diferentes tipos de mensajes de sincronización
            const syncRequest = {
                type: 'get_sync_data',
                since: this.lastSyncTime.toISOString()
            };

            console.log('📤 Enviando solicitud de sincronización:', JSON.stringify(syncRequest));
            this.ws.send(JSON.stringify(syncRequest));

        } catch (error) {
            console.error('❌ Error solicitando sincronización:', error.message);
            throw error;
        }
    }

    // Obtener profesiones disponibles desde la base de datos local
    async getAvailableProfessions() {
        try {
            const stats = await getDatabaseStats();
            return {
                success: true,
                professions: [], // Se llenarán con la sincronización
                count: stats.professions.count
            };
        } catch (error) {
            console.error('❌ Error obteniendo profesiones:', error.message);
            return {
                success: false,
                error: error.message,
                professions: []
            };
        }
    }

    // Iniciar scraping para una profesión específica
    async iniciarScraping(profession) {
        if (!this.isConnected) {
            return {
                success: false,
                message: 'No conectado al servidor de scraping'
            };
        }

        try {
            const scrapingRequest = {
                type: 'scraping',
                query: profession,
                loadMore: false
            };

            this.ws.send(JSON.stringify(scrapingRequest));

            return {
                success: true,
                message: `Scraping iniciado para ${profession}`
            };
        } catch (error) {
            console.error('❌ Error iniciando scraping:', error.message);
            return {
                success: false,
                message: error.message
            };
        }
    }

    // Obtener trabajos desde la base de datos local (reemplaza el cache en memoria)
    async getJobsFromCache(profession = null) {
        try {
            const stats = await getDatabaseStats();
            return []; // Los datos reales vendrán de consultas a la base de datos
        } catch (error) {
            console.error('❌ Error obteniendo trabajos del cache:', error.message);
            return [];
        }
    }

    // Establecer callbacks para eventos
    setCallbacks({ onJobReceived, onScrapingStarted, onScrapingCompleted, onError }) {
        this.onJobReceived = onJobReceived;
        this.onScrapingStarted = onScrapingStarted;
        this.onScrapingCompleted = onScrapingCompleted;
        this.onError = onError;
    }

    // Desconectar del servidor
    disconnect() {
        if (this.ws) {
            this.ws.close();
            this.ws = null;
            this.isConnected = false;
        }
    }

    // Obtener estado de conexión
    getConnectionStatus() {
        return {
            connected: this.isConnected,
            synced: this.isSynced,
            lastSyncTime: this.lastSyncTime,
            serverUrl: this.scrapingServerUrl
        };
    }

    // Forzar nueva sincronización
    async forceSync() {
        this.lastSyncTime = new Date(0); // Resetear para sincronización completa
        await this.syncAllData();
    }

    // Reconectar manualmente
    async reconnect() {
        this.disconnect();
        await this.initializeConnection();
    }
}

export default ScrapingService;