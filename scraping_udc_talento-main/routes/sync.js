// routes/sync.js
import express from "express";
import {
  getDatabaseStats,
  getDeltaData,
  insertSyncData,
  generateDataChecksum,
  cleanupOldData
} from "../db/syncService.js";
import syncManager, { startAutoSync, stopAutoSync, manualSync, getSyncStatus, setSyncConfig } from "../utils/syncManager.js";

const router = express.Router();

/**
 * 🔄 API Endpoints para Sincronización de Base de Datos
 */

// 📊 GET /api/sync/stats - Obtener estadísticas de la base de datos
router.get("/stats", async (req, res) => {
  try {
    const stats = await getDatabaseStats();
    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error("❌ Error obteniendo estadísticas:", error);
    res.status(500).json({
      success: false,
      error: "Error obteniendo estadísticas de la base de datos",
      details: error.message
    });
  }
});

// 📥 GET /api/sync/delta - Obtener datos nuevos desde una fecha específica
router.get("/delta", async (req, res) => {
  try {
    const { since } = req.query;
    
    if (!since) {
      return res.status(400).json({
        success: false,
        error: "Parámetro 'since' es requerido (formato ISO 8601)"
      });
    }

    // Validar formato de fecha
    const sinceDate = new Date(since);
    if (isNaN(sinceDate.getTime())) {
      return res.status(400).json({
        success: false,
        error: "Formato de fecha inválido. Use formato ISO 8601"
      });
    }

    const deltaData = await getDeltaData(since);
    res.json({
      success: true,
      data: deltaData
    });
  } catch (error) {
    console.error("❌ Error obteniendo datos delta:", error);
    res.status(500).json({
      success: false,
      error: "Error obteniendo datos delta",
      details: error.message
    });
  }
});

// 📤 POST /api/sync/receive - Recibir y insertar datos de sincronización
router.post("/receive", async (req, res) => {
  try {
    const syncData = req.body;
    
    if (!syncData || typeof syncData !== 'object') {
      return res.status(400).json({
        success: false,
        error: "Datos de sincronización inválidos"
      });
    }

    const result = await insertSyncData(syncData);
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error("❌ Error insertando datos de sincronización:", error);
    res.status(500).json({
      success: false,
      error: "Error insertando datos de sincronización",
      details: error.message
    });
  }
});

// 🔍 GET /api/sync/checksum/:table - Generar checksum para verificar integridad
router.get("/checksum/:table", async (req, res) => {
  try {
    const { table } = req.params;
    const { since } = req.query;
    
    const validTables = ['jobs', 'professions', 'scrapedLinks'];
    if (!validTables.includes(table)) {
      return res.status(400).json({
        success: false,
        error: `Tabla inválida. Tablas válidas: ${validTables.join(', ')}`
      });
    }

    const checksum = await generateDataChecksum(table, since);
    res.json({
      success: true,
      data: checksum
    });
  } catch (error) {
    console.error("❌ Error generando checksum:", error);
    res.status(500).json({
      success: false,
      error: "Error generando checksum",
      details: error.message
    });
  }
});

// 📤 POST /api/sync/push - Enviar datos delta al servidor principal
router.post("/push", async (req, res) => {
  try {
    const { targetUrl, since } = req.body;
    
    if (!targetUrl) {
      return res.status(400).json({
        success: false,
        error: "URL del servidor objetivo es requerida"
      });
    }

    // Obtener datos delta
    const deltaData = await getDeltaData(since || new Date(0).toISOString());
    
    // Enviar datos al servidor principal
    const response = await fetch(`${targetUrl}/api/sync/receive`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(deltaData)
    });

    if (!response.ok) {
      throw new Error(`Error del servidor remoto: ${response.status} ${response.statusText}`);
    }

    const result = await response.json();
    
    res.json({
      success: true,
      message: "Datos enviados exitosamente al servidor principal",
      data: {
        sent: deltaData.count,
        remoteResult: result
      }
    });
  } catch (error) {
    console.error("❌ Error enviando datos al servidor principal:", error);
    res.status(500).json({
      success: false,
      error: "Error enviando datos al servidor principal",
      details: error.message
    });
  }
});

// 🔄 POST /api/sync/full - Sincronización completa bidireccional
router.post("/full", async (req, res) => {
  try {
    const { targetUrl, direction = 'both' } = req.body; // 'push', 'pull', 'both'
    
    if (!targetUrl) {
      return res.status(400).json({
        success: false,
        error: "URL del servidor objetivo es requerida"
      });
    }

    const results = {
      push: null,
      pull: null
    };

    // Push: Enviar nuestros datos al servidor principal
    if (direction === 'push' || direction === 'both') {
      try {
        const localStats = await getDatabaseStats();
        const deltaData = await getDeltaData(new Date(0).toISOString()); // Todos los datos
        
        const pushResponse = await fetch(`${targetUrl}/api/sync/receive`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(deltaData)
        });

        if (pushResponse.ok) {
          results.push = await pushResponse.json();
        } else {
          results.push = { success: false, error: `Error ${pushResponse.status}` };
        }
      } catch (error) {
        results.push = { success: false, error: error.message };
      }
    }

    // Pull: Obtener datos del servidor principal
    if (direction === 'pull' || direction === 'both') {
      try {
        const pullResponse = await fetch(`${targetUrl}/api/sync/delta?since=${new Date(0).toISOString()}`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json'
          }
        });

        if (pullResponse.ok) {
          const remoteData = await pullResponse.json();
          if (remoteData.success && remoteData.data) {
            results.pull = await insertSyncData(remoteData.data);
          }
        } else {
          results.pull = { success: false, error: `Error ${pullResponse.status}` };
        }
      } catch (error) {
        results.pull = { success: false, error: error.message };
      }
    }

    res.json({
      success: true,
      message: "Sincronización completa finalizada",
      data: results
    });
  } catch (error) {
    console.error("❌ Error en sincronización completa:", error);
    res.status(500).json({
      success: false,
      error: "Error en sincronización completa",
      details: error.message
    });
  }
});

// 🧹 DELETE /api/sync/cleanup - Limpiar datos antiguos
router.delete("/cleanup", async (req, res) => {
  try {
    const { days = 30 } = req.query;
    const daysOld = parseInt(days);
    
    if (isNaN(daysOld) || daysOld < 1) {
      return res.status(400).json({
        success: false,
        error: "Parámetro 'days' debe ser un número mayor a 0"
      });
    }

    const result = await cleanupOldData(daysOld);
    res.json({
      success: true,
      message: `Datos antiguos limpiados (${daysOld} días)`,
      data: result
    });
  } catch (error) {
    console.error("❌ Error limpiando datos antiguos:", error);
    res.status(500).json({
      success: false,
      error: "Error limpiando datos antiguos",
      details: error.message
    });
  }
});

// 🚀 POST /api/sync/start - Iniciar sincronización automática
router.post("/start", async (req, res) => {
  try {
    const { mainServerUrl } = req.body;
    
    if (!mainServerUrl) {
      return res.status(400).json({
        success: false,
        error: "URL del servidor principal es requerida"
      });
    }

    startAutoSync(mainServerUrl);
    
    res.json({
      success: true,
      message: "Sincronización automática iniciada",
      data: getSyncStatus()
    });
  } catch (error) {
    console.error("❌ Error iniciando sincronización automática:", error);
    res.status(500).json({
      success: false,
      error: "Error iniciando sincronización automática",
      details: error.message
    });
  }
});

// 🛑 POST /api/sync/stop - Detener sincronización automática
router.post("/stop", async (req, res) => {
  try {
    stopAutoSync();
    
    res.json({
      success: true,
      message: "Sincronización automática detenida"
    });
  } catch (error) {
    console.error("❌ Error deteniendo sincronización automática:", error);
    res.status(500).json({
      success: false,
      error: "Error deteniendo sincronización automática",
      details: error.message
    });
  }
});

// 🔄 POST /api/sync/manual - Ejecutar sincronización manual
router.post("/manual", async (req, res) => {
  try {
    await manualSync();
    
    res.json({
      success: true,
      message: "Sincronización manual completada"
    });
  } catch (error) {
    console.error("❌ Error en sincronización manual:", error);
    res.status(500).json({
      success: false,
      error: "Error en sincronización manual",
      details: error.message
    });
  }
});

// 📊 GET /api/sync/status - Obtener estado de sincronización
router.get("/status", async (req, res) => {
  try {
    const status = getSyncStatus();
    
    res.json({
      success: true,
      data: status
    });
  } catch (error) {
    console.error("❌ Error obteniendo estado de sincronización:", error);
    res.status(500).json({
      success: false,
      error: "Error obteniendo estado de sincronización",
      details: error.message
    });
  }
});

// ⚙️ POST /api/sync/config - Configurar sincronización
router.post("/config", async (req, res) => {
  try {
    const { mainServerUrl, intervalMs } = req.body;
    
    setSyncConfig(mainServerUrl, intervalMs);
    
    res.json({
      success: true,
      message: "Configuración de sincronización actualizada",
      data: getSyncStatus()
    });
  } catch (error) {
    console.error("❌ Error configurando sincronización:", error);
    res.status(500).json({
      success: false,
      error: "Error configurando sincronización",
      details: error.message
    });
  }
});

export default router;