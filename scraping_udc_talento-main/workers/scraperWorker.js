import { workerData, parentPort } from 'worker_threads';
import { createScrapedLink, markLinkAsProcessed } from '../db/prismaService.js';
import { insertJob } from '../db/jobService.js';
import { MAX_LINKS_PER_SOURCE } from '../config.js';
import { PerformanceMetrics } from '../utils/performance.js';

// Importar todos los scrapers habilitados
import {
  scrapeColombiaTrabajosLinks,
  scrapeColombiaTrabajosDetails,
} from '../scraper/sites/colombiaTrabajos.js';

import {
  scrapeElEmpleoLinks,
  scrapeElEmpleoDetails,
} from '../scraper/sites/elempleo.js';

import {
  scrapeComputrabajoLinks,
  scrapeComputrabajoDetails,
} from '../scraper/sites/compuTrabajo.js';

// 📦 Registro central de scrapers disponibles
const scrapers = {
  colombiatrabajos: {
    getLinks: scrapeColombiaTrabajosLinks,
    getDetails: scrapeColombiaTrabajosDetails,
  },
  elempleo: {
    getLinks: scrapeElEmpleoLinks,
    getDetails: scrapeElEmpleoDetails,
  },
  computrabajo: {
    getLinks: scrapeComputrabajoLinks,
    getDetails: scrapeComputrabajoDetails,
  },
};

// 🔧 Normalizador de URLs para evitar duplicados por parámetros
function normalizeUrl(url) {
  try {
    const u = new URL(url);
    u.search = ''; // elimina parámetros como ?utm=...
    u.hash = ''; // elimina anchors como #section
    return u.toString();
  } catch {
    return url; // fallback si la URL está mal formada
  }
}

async function processSource(sourceName, query) {
  const sourceStartTime = PerformanceMetrics.start(
    `${sourceName} proceso completo`
  );

  try {
    const scraper = scrapers[sourceName];
    if (!scraper) throw new Error(`Fuente desconocida: ${sourceName}`);

    console.log(`🔍 Iniciando búsqueda en ${sourceName} para: ${query}`);

    let insertedJobs = 0;
    let currentPage = 1;
    const maxPages = 100;

    while (insertedJobs < MAX_LINKS_PER_SOURCE && currentPage <= maxPages) {
      const links = await scraper.getLinks(query, currentPage);
      console.log(
        `📄 Página ${currentPage} - Links encontrados: ${links.length}`
      );

      if (!links || links.length === 0) break;

      for (const rawUrl of links) {
        const url = normalizeUrl(rawUrl); // 🔄 Normalización antes de verificar

        const scrapedLink = await createScrapedLink(url, sourceName, query);
        if (!scrapedLink) {
          console.log(`⚠️ Link ya procesado: ${url}`);
          continue;
        }

        const jobData = await scraper.getDetails(rawUrl); // usa el original para obtener detalles
        if (!jobData) continue;

        const savedJob = await insertJob(
          { ...jobData, source: sourceName, queryUsed: query },
          query
        );

        if (savedJob) {
          await markLinkAsProcessed(url, sourceName, query);
          parentPort.postMessage({
            type: 'job_inserted',
            data: savedJob,
          });
          insertedJobs++;
        }

        if (insertedJobs >= MAX_LINKS_PER_SOURCE) break;
      }

      if (sourceName !== 'colombiatrabajos') {
        currentPage++;
      } else {
        break; // 🔒 evita pasar a otra página
      }

      currentPage++;
    }

    console.log(`✅ Trabajos insertados en ${sourceName}: ${insertedJobs}`);
  } catch (err) {
    console.error(`❌ Error en ${sourceName}:`, err.message);
  } finally {
    PerformanceMetrics.end(`${sourceName} proceso completo`, sourceStartTime);
  }
}

(async () => {
  const { query, source } = workerData;
  await processSource(source, query);
})();
