// utils/syncManager.js
import { getDeltaData, insertSyncData, getDatabaseStats } from "../db/syncService.js";
import { broadcastToClients } from "../ws/websocketServer.js";

/**
 * 🔄 Gestor de Sincronización Automática
 * Maneja la sincronización automática entre servidores
 */

class SyncManager {
  constructor() {
    this.isRunning = false;
    this.lastSyncTime = new Date(0); // Epoch time para primera sincronización
    this.syncInterval = null;
    this.mainServerUrl = process.env.MAIN_SERVER_URL || null;
    this.syncIntervalMs = parseInt(process.env.SYNC_INTERVAL_MS) || 30000; // 30 segundos por defecto
    this.maxRetries = 3;
    this.retryDelay = 5000; // 5 segundos
  }

  /**
   * 🚀 Iniciar sincronización automática
   */
  start(mainServerUrl = null) {
    if (this.isRunning) {
      console.log("⚠️ Sincronización ya está en ejecución");
      return;
    }

    if (mainServerUrl) {
      this.mainServerUrl = mainServerUrl;
    }

    if (!this.mainServerUrl) {
      console.log("⚠️ URL del servidor principal no configurada. Sincronización deshabilitada.");
      return;
    }

    this.isRunning = true;
    console.log(`🔄 Iniciando sincronización automática cada ${this.syncIntervalMs}ms`);
    console.log(`📡 Servidor principal: ${this.mainServerUrl}`);

    // Sincronización inicial
    this.performSync();

    // Configurar intervalo de sincronización
    this.syncInterval = setInterval(() => {
      this.performSync();
    }, this.syncIntervalMs);
  }

  /**
   * 🛑 Detener sincronización automática
   */
  stop() {
    if (!this.isRunning) {
      return;
    }

    this.isRunning = false;
    if (this.syncInterval) {
      clearInterval(this.syncInterval);
      this.syncInterval = null;
    }
    console.log("🛑 Sincronización automática detenida");
  }

  /**
   * 🔄 Realizar sincronización
   */
  async performSync() {
    if (!this.mainServerUrl) {
      return;
    }

    try {
      console.log("🔄 Iniciando sincronización...");
      
      // Verificar si es la primera sincronización (sincronización completa)
      const isFirstSync = this.lastSyncTime.getTime() === 0;
      
      if (isFirstSync) {
        console.log("🚀 Primera sincronización - Sincronización completa inicial");
      }
      
      // Notificar inicio de sincronización
      this.broadcastSyncStatus('sync_started', {
        timestamp: new Date().toISOString(),
        lastSyncTime: this.lastSyncTime.toISOString(),
        isFirstSync
      });

      // 1. Enviar nuestros datos al servidor principal (Push)
      const pushResult = await this.pushDataToMain();
      
      // 2. Obtener datos del servidor principal (Pull)
      const pullResult = await this.pullDataFromMain();

      // Actualizar tiempo de última sincronización
      this.lastSyncTime = new Date();

      // Notificar finalización exitosa
      this.broadcastSyncStatus('sync_completed', {
        timestamp: this.lastSyncTime.toISOString(),
        pushResult,
        pullResult,
        isFirstSync
      });

      if (isFirstSync) {
        console.log("✅ Sincronización completa inicial completada exitosamente");
      } else {
        console.log("✅ Sincronización delta completada exitosamente");
      }
    } catch (error) {
      console.error("❌ Error en sincronización:", error);
      
      // Notificar error
      this.broadcastSyncStatus('sync_error', {
        timestamp: new Date().toISOString(),
        error: error.message
      });
    }
  }

  /**
   * 📤 Enviar datos al servidor principal
   */
  async pushDataToMain() {
    try {
      // Obtener datos delta desde la última sincronización
      const deltaData = await getDeltaData(this.lastSyncTime.toISOString());
      
      if (deltaData.count.jobs === 0 && 
          deltaData.count.professions === 0 && 
          deltaData.count.scrapedLinks === 0) {
        console.log("📤 No hay datos nuevos para enviar");
        return { success: true, message: "No hay datos nuevos", sent: 0 };
      }

      console.log(`📤 Enviando ${deltaData.count.jobs} trabajos, ${deltaData.count.professions} profesiones, ${deltaData.count.scrapedLinks} enlaces`);

      const response = await this.fetchWithRetry(`${this.mainServerUrl}/api/sync/receive`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(deltaData)
      });

      if (!response.ok) {
        throw new Error(`Error del servidor principal: ${response.status} ${response.statusText}`);
      }

      const result = await response.json();
      console.log("✅ Datos enviados exitosamente al servidor principal");
      
      return {
        success: true,
        sent: deltaData.count,
        remoteResult: result
      };
    } catch (error) {
      console.error("❌ Error enviando datos al servidor principal:", error);
      throw error;
    }
  }

  /**
   * 📥 Obtener datos del servidor principal
   */
  async pullDataFromMain() {
    try {
      console.log("📥 Obteniendo datos del servidor principal...");

      const response = await this.fetchWithRetry(
        `${this.mainServerUrl}/api/sync/delta?since=${this.lastSyncTime.toISOString()}`
      );

      if (!response.ok) {
        throw new Error(`Error del servidor principal: ${response.status} ${response.statusText}`);
      }

      const remoteData = await response.json();
      
      if (!remoteData.success || !remoteData.data) {
        throw new Error("Respuesta inválida del servidor principal");
      }

      const deltaData = remoteData.data;
      
      if (deltaData.count.jobs === 0 && 
          deltaData.count.professions === 0 && 
          deltaData.count.scrapedLinks === 0) {
        console.log("📥 No hay datos nuevos del servidor principal");
        return { success: true, message: "No hay datos nuevos", received: 0 };
      }

      console.log(`📥 Recibiendo ${deltaData.count.jobs} trabajos, ${deltaData.count.professions} profesiones, ${deltaData.count.scrapedLinks} enlaces`);

      // Insertar datos recibidos
      const insertResult = await insertSyncData(deltaData);
      
      console.log("✅ Datos del servidor principal insertados exitosamente");
      
      return {
        success: true,
        received: deltaData.count,
        insertResult
      };
    } catch (error) {
      console.error("❌ Error obteniendo datos del servidor principal:", error);
      throw error;
    }
  }

  /**
   * 🔄 Fetch con reintentos
   */
  async fetchWithRetry(url, options = {}, retries = this.maxRetries) {
    for (let i = 0; i < retries; i++) {
      try {
        const response = await fetch(url, {
          timeout: 10000, // 10 segundos timeout
          ...options
        });
        return response;
      } catch (error) {
        console.warn(`⚠️ Intento ${i + 1}/${retries} falló:`, error.message);
        
        if (i === retries - 1) {
          throw error;
        }
        
        // Esperar antes del siguiente intento
        await new Promise(resolve => setTimeout(resolve, this.retryDelay));
      }
    }
  }

  /**
   * 📡 Transmitir estado de sincronización via WebSocket
   */
  broadcastSyncStatus(event, data) {
    try {
      broadcastToClients({
        type: 'sync_status',
        event,
        data,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error("❌ Error transmitiendo estado de sincronización:", error);
    }
  }

  /**
   * 🔄 Sincronización manual
   */
  async manualSync() {
    if (!this.mainServerUrl) {
      throw new Error("URL del servidor principal no configurada");
    }

    console.log("🔄 Iniciando sincronización manual...");
    await this.performSync();
  }

  /**
   * 📊 Obtener estado de sincronización
   */
  getStatus() {
    return {
      isRunning: this.isRunning,
      mainServerUrl: this.mainServerUrl,
      lastSyncTime: this.lastSyncTime.toISOString(),
      syncIntervalMs: this.syncIntervalMs,
      nextSyncIn: this.isRunning ? 
        Math.max(0, this.syncIntervalMs - (Date.now() - this.lastSyncTime.getTime())) : 
        null
    };
  }

  /**
   * ⚙️ Configurar URL del servidor principal
   */
  setMainServerUrl(url) {
    this.mainServerUrl = url;
    console.log(`📡 URL del servidor principal actualizada: ${url}`);
  }

  /**
   * ⚙️ Configurar intervalo de sincronización
   */
  setSyncInterval(intervalMs) {
    this.syncIntervalMs = intervalMs;
    
    if (this.isRunning) {
      // Reiniciar con nuevo intervalo
      this.stop();
      this.start();
    }
    
    console.log(`⏱️ Intervalo de sincronización actualizado: ${intervalMs}ms`);
  }
}

// Instancia singleton
const syncManager = new SyncManager();

export default syncManager;

// Funciones de utilidad para usar en otros módulos
export const startAutoSync = (mainServerUrl) => syncManager.start(mainServerUrl);
export const stopAutoSync = () => syncManager.stop();
export const manualSync = () => syncManager.manualSync();
export const getSyncStatus = () => syncManager.getStatus();
export const setSyncConfig = (url, intervalMs) => {
  if (url) syncManager.setMainServerUrl(url);
  if (intervalMs) syncManager.setSyncInterval(intervalMs);
};