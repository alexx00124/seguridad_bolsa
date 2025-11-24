import { Worker } from 'worker_threads';
import { getCollections } from '../db/jobService.js';
import { JOB_SOURCES } from '../config.js';
import { PerformanceMetrics } from '../utils/performance.js';
import { getAllowedProfessions } from '../db/professionService.js';
import syncManager, { manualSync, getSyncStatus, setSyncConfig } from '../utils/syncManager.js';
import { getDeltaData, getFullData } from '../db/syncService.js';

export async function handleMessage(ws, message, clientConnection) {
  switch (message.type) {
    case 'get_collections':
      const collectionsStart = PerformanceMetrics.start('Obtener colecciones');
      const collections = await getCollections();
      ws.send(JSON.stringify({ type: 'collections_list', data: collections }));
      PerformanceMetrics.end('Obtener colecciones', collectionsStart);
      break;

    case 'scraping':
      const { query, loadMore } = message;
      if (!query) {
        return ws.send(
          JSON.stringify({ type: 'error', message: 'Query requerido' })
        );
      }

      // Validar profesión contra SQLite
      const allowedProfessions = await getAllowedProfessions();
      const normalizedProfession = query.toLowerCase().trim();
      if (!allowedProfessions.includes(normalizedProfession)) {
        return ws.send(
          JSON.stringify({
            type: 'error',
            message: `La profesión '${query}' no está permitida según SQLite`,
          })
        );
      }

      // Validar colección si es loadMore
      if (loadMore) {
        const collections = await getCollections();
        const normalizedQuery = normalizedProfession
          .replace(/\s+/g, '_')
          .replace(/[^a-z0-9_]/g, '');
        if (!collections.some((col) => col.name === normalizedQuery)) {
          return ws.send(
            JSON.stringify({
              type: 'error',
              message: 'Colección no encontrada',
            })
          );
        }
      }

      const sources = JOB_SOURCES.filter((s) => s.enabled);
      sources.forEach((source) => {
        const worker = new Worker('./workers/scraperWorker.js', {
          workerData: {
            query,
            isLoadMore: loadMore || false,
            source: source.name,
          },
        });

        worker.on('message', (msg) => {
          if (msg.type === 'job_inserted' && clientConnection) {
            clientConnection.send(
              JSON.stringify({
                type: 'job_data',
                data: msg.data,
              })
            );
          }
        });

        worker.on('error', (err) => {
          console.error(`Worker ${source.name} error:`, err);
          ws.send(
            JSON.stringify({
              type: 'error',
              message: `Error en ${source.name}`,
            })
          );
        });

        worker.on('exit', (code) => {
          console.log(`Worker ${source.name} finalizado con código ${code}`);
        });
      });

      ws.send(
        JSON.stringify({
          type: 'scraping_started',
          message: 'Scraping iniciado en fuentes habilitadas',
        })
      );
      break;

    case 'sync_manual':
      try {
        await manualSync();
        ws.send(JSON.stringify({
          type: 'sync_response',
          message: 'Sincronización manual completada'
        }));
      } catch (error) {
        ws.send(JSON.stringify({
          type: 'error',
          message: `Error en sincronización: ${error.message}`
        }));
      }
      break;

    case 'sync_status':
      const status = getSyncStatus();
      ws.send(JSON.stringify({
        type: 'sync_status_response',
        data: status
      }));
      break;

    case 'sync_config':
      const { mainServerUrl, intervalMs } = message;
      try {
        setSyncConfig(mainServerUrl, intervalMs);
        ws.send(JSON.stringify({
          type: 'sync_config_response',
          message: 'Configuración de sincronización actualizada'
        }));
      } catch (error) {
        ws.send(JSON.stringify({
          type: 'error',
          message: `Error configurando sincronización: ${error.message}`
        }));
      }
      break;

    case 'get_sync_data':
      try {
        const { since } = message;
        const sinceDate = since || '1970-01-01T00:00:00.000Z';
        
        console.log(`📥 Solicitud de datos de sincronización desde: ${sinceDate}`);
        
        // Obtener datos delta o completos según la fecha
        const syncData = await getDeltaData(sinceDate);
        
        ws.send(JSON.stringify({
          type: 'sync_data',
          data: syncData
        }));
        
        console.log(`📤 Enviados ${syncData.count.jobs} trabajos, ${syncData.count.professions} profesiones, ${syncData.count.scrapedLinks} enlaces`);
      } catch (error) {
        console.error('❌ Error obteniendo datos de sincronización:', error);
        ws.send(JSON.stringify({
          type: 'error',
          message: `Error obteniendo datos de sincronización: ${error.message}`
        }));
      }
      break;

    default:
      ws.send(
        JSON.stringify({
          type: 'error',
          message: 'Tipo de mensaje no reconocido',
        })
      );
  }
}
