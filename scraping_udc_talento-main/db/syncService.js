// db/syncService.js
import { PrismaClient } from "@prisma/client";
import * as dotenv from "dotenv";
dotenv.config();

const prisma = new PrismaClient();

/**
 * 🔄 Servicio de Sincronización de Base de Datos
 * Maneja la sincronización delta entre el servidor principal y el servidor de scraping
 */

// 📊 Obtener estadísticas de la base de datos local
export async function getDatabaseStats() {
  try {
    const [jobsCount, professionsCount, scrapedLinksCount] = await Promise.all([
      prisma.job.count(),
      prisma.profession.count(),
      prisma.scrapedLink.count()
    ]);

    const lastUpdates = await Promise.all([
      prisma.job.findFirst({ orderBy: { createdAt: 'desc' }, select: { createdAt: true } }),
      prisma.profession.findFirst({ orderBy: { createdAt: 'desc' }, select: { createdAt: true } }),
      prisma.scrapedLink.findFirst({ orderBy: { updatedAt: 'desc' }, select: { updatedAt: true } })
    ]);

    return {
      jobs: {
        count: jobsCount,
        lastUpdate: lastUpdates[0]?.createdAt || null
      },
      professions: {
        count: professionsCount,
        lastUpdate: lastUpdates[1]?.createdAt || null
      },
      scrapedLinks: {
        count: scrapedLinksCount,
        lastUpdate: lastUpdates[2]?.updatedAt || null
      },
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    console.error("❌ Error obteniendo estadísticas de BD:", error);
    throw error;
  }
}

// 📥 Obtener TODOS los datos de la base de datos (Sincronización Completa)
export async function getFullData() {
  try {
    const [allJobs, allProfessions, allScrapedLinks] = await Promise.all([
      prisma.job.findMany({
        orderBy: { createdAt: 'asc' }
      }),
      prisma.profession.findMany({
        orderBy: { createdAt: 'asc' }
      }),
      prisma.scrapedLink.findMany({
        orderBy: { updatedAt: 'asc' }
      })
    ]);

    return {
      jobs: allJobs,
      professions: allProfessions,
      scrapedLinks: allScrapedLinks,
      timestamp: new Date().toISOString(),
      count: {
        jobs: allJobs.length,
        professions: allProfessions.length,
        scrapedLinks: allScrapedLinks.length
      },
      isFullSync: true
    };
  } catch (error) {
    console.error("❌ Error obteniendo datos completos:", error);
    throw error;
  }
}

// 📥 Obtener datos nuevos desde una fecha específica (Delta Sync)
export async function getDeltaData(since) {
  try {
    const sinceDate = new Date(since);
    
    // Si la fecha es muy antigua (primera sincronización), hacer sync completo
    const epochDate = new Date(0);
    if (sinceDate.getTime() === epochDate.getTime()) {
      console.log("🔄 Primera sincronización - obteniendo todos los datos");
      return await getFullData();
    }
    
    const [newJobs, newProfessions, updatedScrapedLinks] = await Promise.all([
      prisma.job.findMany({
        where: {
          createdAt: {
            gt: sinceDate
          }
        },
        orderBy: { createdAt: 'asc' }
      }),
      prisma.profession.findMany({
        where: {
          createdAt: {
            gt: sinceDate
          }
        },
        orderBy: { createdAt: 'asc' }
      }),
      prisma.scrapedLink.findMany({
        where: {
          updatedAt: {
            gt: sinceDate
          }
        },
        orderBy: { updatedAt: 'asc' }
      })
    ]);

    return {
      jobs: newJobs,
      professions: newProfessions,
      scrapedLinks: updatedScrapedLinks,
      timestamp: new Date().toISOString(),
      count: {
        jobs: newJobs.length,
        professions: newProfessions.length,
        scrapedLinks: updatedScrapedLinks.length
      },
      isFullSync: false
    };
  } catch (error) {
    console.error("❌ Error obteniendo datos delta:", error);
    throw error;
  }
}

// 📤 Insertar datos recibidos de sincronización
export async function insertSyncData(syncData) {
  try {
    const results = {
      jobs: { inserted: 0, updated: 0, errors: 0 },
      professions: { inserted: 0, updated: 0, errors: 0 },
      scrapedLinks: { inserted: 0, updated: 0, errors: 0 }
    };

    const isFullSync = syncData.isFullSync || false;
    if (isFullSync) {
      console.log("🔄 Procesando sincronización completa...");
    }

    // Insertar trabajos
    if (syncData.jobs && syncData.jobs.length > 0) {
      for (const job of syncData.jobs) {
        try {
          const result = await prisma.job.upsert({
            where: {
              unique_job: {
                url: job.url,
                source: job.source,
                queryUsed: job.queryUsed
              }
            },
            update: {
              title: job.title,
              company: job.company,
              description: job.description,
              location: job.location,
              salary: job.salary,
              vacancies: job.vacancies,
              descripcionIA: job.descripcionIA,
              procesadoIA: job.procesadoIA,
              rawTitle: job.rawTitle,
              rawSalary: job.rawSalary,
              rawLocation: job.rawLocation,
              fechaScrap: job.fechaScrap,
              relevanceScore: job.relevanceScore,
              searchKeywords: job.searchKeywords,
              updatedAt: new Date()
            },
            create: {
              ...job,
              id: undefined // Let auto-increment handle the ID
            }
          });
          
          // Verificar si fue creado o actualizado
          const wasCreated = result.createdAt.getTime() === result.updatedAt.getTime();
          if (wasCreated) {
            results.jobs.inserted++;
          } else {
            results.jobs.updated++;
          }
        } catch (error) {
          console.error(`❌ Error procesando trabajo ${job.url}:`, error.message);
          results.jobs.errors++;
        }
      }
    }

    // Insertar profesiones
    if (syncData.professions && syncData.professions.length > 0) {
      for (const profession of syncData.professions) {
        try {
          const result = await prisma.profession.upsert({
            where: { name: profession.name },
            update: {
              updatedAt: new Date()
            },
            create: {
              name: profession.name,
              createdAt: profession.createdAt
            }
          });
          
          const wasCreated = result.createdAt.getTime() === result.updatedAt.getTime();
          if (wasCreated) {
            results.professions.inserted++;
          } else {
            results.professions.updated++;
          }
        } catch (error) {
          console.error(`❌ Error procesando profesión ${profession.name}:`, error.message);
          results.professions.errors++;
        }
      }
    }

    // Insertar enlaces scrapeados
    if (syncData.scrapedLinks && syncData.scrapedLinks.length > 0) {
      for (const link of syncData.scrapedLinks) {
        try {
          const result = await prisma.scrapedLink.upsert({
            where: {
              unique_scraped_link: {
                url: link.url,
                source: link.source,
                query: link.query
              }
            },
            update: {
              processed: link.processed,
              updatedAt: new Date(),
              retries: link.retries,
              lastTry: link.lastTry,
              title: link.title,
              foundDate: link.foundDate,
              fechaScrap: link.fechaScrap
            },
            create: {
              ...link,
              id: undefined // Let auto-increment handle the ID
            }
          });
          
          const wasCreated = result.createdAt.getTime() === result.updatedAt.getTime();
          if (wasCreated) {
            results.scrapedLinks.inserted++;
          } else {
            results.scrapedLinks.updated++;
          }
        } catch (error) {
          console.error(`❌ Error procesando enlace ${link.url}:`, error.message);
          results.scrapedLinks.errors++;
        }
      }
    }

    const totalProcessed = results.jobs.inserted + results.jobs.updated + 
                          results.professions.inserted + results.professions.updated + 
                          results.scrapedLinks.inserted + results.scrapedLinks.updated;

    console.log(`✅ Sincronización completada: ${totalProcessed} registros procesados`);
    console.log(`📊 Jobs: ${results.jobs.inserted} nuevos, ${results.jobs.updated} actualizados`);
    console.log(`📊 Profesiones: ${results.professions.inserted} nuevas, ${results.professions.updated} actualizadas`);
    console.log(`📊 Enlaces: ${results.scrapedLinks.inserted} nuevos, ${results.scrapedLinks.updated} actualizados`);

    return {
      success: true,
      results,
      totalProcessed,
      isFullSync,
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    console.error("❌ Error insertando datos de sincronización:", error);
    throw error;
  }
}

// 🔍 Comparar checksums para verificar integridad
export async function generateDataChecksum(tableName, since = null) {
  try {
    let data;
    const sinceDate = since ? new Date(since) : null;

    switch (tableName) {
      case 'jobs':
        data = await prisma.job.findMany({
          where: sinceDate ? { createdAt: { gt: sinceDate } } : {},
          select: { id: true, url: true, createdAt: true, updatedAt: true }
        });
        break;
      case 'professions':
        data = await prisma.profession.findMany({
          where: sinceDate ? { createdAt: { gt: sinceDate } } : {},
          select: { id: true, name: true, createdAt: true }
        });
        break;
      case 'scrapedLinks':
        data = await prisma.scrapedLink.findMany({
          where: sinceDate ? { updatedAt: { gt: sinceDate } } : {},
          select: { id: true, url: true, createdAt: true, updatedAt: true }
        });
        break;
      default:
        throw new Error(`Tabla no válida: ${tableName}`);
    }

    // Generar un hash simple basado en los IDs y timestamps
    const dataString = data.map(item => 
      `${item.id}-${item.createdAt || item.updatedAt}`
    ).sort().join('|');
    
    // Simple hash function
    let hash = 0;
    for (let i = 0; i < dataString.length; i++) {
      const char = dataString.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }

    return {
      tableName,
      checksum: hash.toString(16),
      count: data.length,
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    console.error(`❌ Error generando checksum para ${tableName}:`, error);
    throw error;
  }
}

// 🧹 Limpiar datos antiguos (opcional)
export async function cleanupOldData(daysOld = 30) {
  try {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysOld);

    const deletedScrapedLinks = await prisma.scrapedLink.deleteMany({
      where: {
        processed: true,
        updatedAt: {
          lt: cutoffDate
        }
      }
    });

    return {
      deletedScrapedLinks: deletedScrapedLinks.count,
      cutoffDate: cutoffDate.toISOString()
    };
  } catch (error) {
    console.error("❌ Error limpiando datos antiguos:", error);
    throw error;
  }
}