
/*
    El archivo databaseService.js implementa un servicio de base de datos para la funcionalidad de scraping de trabajos.
    Este servicio utiliza SQLite como base de datos local, gestionando la conexión, creación de tablas, índices y
    configuraciones de rendimiento. Proporciona funciones para obtener estadísticas, datos completos, datos delta
    (incrementales) y para insertar tanto datos individuales como datos de sincronización. El servicio está diseñado para
    ser un singleton, es decir, solo se crea una instancia de la base de datos y se reutiliza.
*/

import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import path from 'path';
import { fileURLToPath } from 'url';  // Importa la función fileURLToPath para convertir una URL de archivo a una ruta.

const __filename = fileURLToPath(import.meta.url);  // Obtiene la ruta del archivo actual.
const __dirname = path.dirname(__filename); // Obtiene el directorio del archivo actual.

// Configuración de la base de datos - guardar en la carpeta database
const DB_PATH = path.join(__dirname, 'database.db');

// Abrir conexión a la base de datos
let db = null;

async function getDatabase() {
  if (!db) {
    db = await open({
      filename: DB_PATH,
      driver: sqlite3.Database
    });
    
    // Crear las tablas si no existen
    await createTables();
  }
  return db;
}

// Crear todas las tablas con la estructura exacta del otro servidor
async function createTables() {
  const database = await db;
  
  // Tabla de enlaces scrapeados
  await database.exec(`
    CREATE TABLE IF NOT EXISTS ScrapedLink (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      url TEXT NOT NULL,
      source TEXT NOT NULL,
      query TEXT NOT NULL,
      processed BOOLEAN DEFAULT 0,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      retries INTEGER DEFAULT 0,
      lastTry DATETIME DEFAULT CURRENT_TIMESTAMP,
      title TEXT,
      foundDate DATETIME DEFAULT CURRENT_TIMESTAMP,
      fechaScrap DATETIME,
      UNIQUE(url, source, query)
    );
  `);

  // Tabla de profesiones
  await database.exec(`
    CREATE TABLE IF NOT EXISTS Profession (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT UNIQUE NOT NULL,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Tabla de trabajos
  await database.exec(`
    CREATE TABLE IF NOT EXISTS Job (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      company TEXT NOT NULL,
      description TEXT NOT NULL,
      location TEXT NOT NULL,
      salary TEXT NOT NULL,
      vacancies TEXT NOT NULL,
      url TEXT NOT NULL,
      source TEXT NOT NULL,
      queryUsed TEXT NOT NULL,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      descripcionIA TEXT,
      procesadoIA BOOLEAN DEFAULT 0,
      rawTitle TEXT,
      rawSalary TEXT,
      rawLocation TEXT,
      fechaScrap DATETIME,
      relevanceScore INTEGER,
      searchKeywords TEXT,
      UNIQUE(url, source, queryUsed)
    );
  `);

  // Índices optimizados para consultas masivas
  await database.exec(`
    -- Índices principales para rendimiento
    CREATE INDEX IF NOT EXISTS idx_job_query_created ON Job(queryUsed, createdAt DESC);
    CREATE INDEX IF NOT EXISTS idx_job_created_desc ON Job(createdAt DESC);
    CREATE INDEX IF NOT EXISTS idx_job_company ON Job(company);
    CREATE INDEX IF NOT EXISTS idx_job_location ON Job(location);
    
    -- Índices para búsqueda de texto (FTS)
    CREATE INDEX IF NOT EXISTS idx_job_title ON Job(title);
    CREATE INDEX IF NOT EXISTS idx_job_description_partial ON Job(description);
    
    -- Índices compuestos para consultas complejas
    CREATE INDEX IF NOT EXISTS idx_job_query_company_created ON Job(queryUsed, company, createdAt DESC);
    CREATE INDEX IF NOT EXISTS idx_job_source_created ON Job(source, createdAt DESC);
    
    -- Índices para otras tablas
    CREATE INDEX IF NOT EXISTS idx_scrapedlink_query_processed ON ScrapedLink(query, processed, createdAt);
    CREATE INDEX IF NOT EXISTS idx_profession_name ON Profession(name);
  `);

  // Configuraciones de rendimiento para SQLite
  await database.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA synchronous = NORMAL;
    PRAGMA cache_size = 10000;
    PRAGMA temp_store = MEMORY;
    PRAGMA mmap_size = 268435456;
  `);
}

// 📊 Obtener estadísticas de la base de datos
export async function getDatabaseStats() {
  const database = await getDatabase();
  
  const [jobs, professions, scrapedLinks] = await Promise.all([
    database.get('SELECT COUNT(*) as count, MAX(createdAt) as lastUpdate FROM Job'),
    database.get('SELECT COUNT(*) as count, MAX(createdAt) as lastUpdate FROM Profession'),
    database.get('SELECT COUNT(*) as count, MAX(createdAt) as lastUpdate FROM ScrapedLink')
  ]);

  return {
    jobs: { count: jobs.count, lastUpdate: jobs.lastUpdate },
    professions: { count: professions.count, lastUpdate: professions.lastUpdate },
    scrapedLinks: { count: scrapedLinks.count, lastUpdate: scrapedLinks.lastUpdate },
    timestamp: new Date().toISOString()
  };
}

// 📥 Obtener datos completos (primera sincronización)
export async function getFullData() {
  const database = await getDatabase();
  
  const [jobs, professions, scrapedLinks] = await Promise.all([
    database.all('SELECT * FROM Job ORDER BY createdAt'),
    database.all('SELECT * FROM Profession ORDER BY createdAt'),
    database.all('SELECT * FROM ScrapedLink ORDER BY createdAt')
  ]);

  return {
    jobs,
    professions,
    scrapedLinks,
    count: {
      jobs: jobs.length,
      professions: professions.length,
      scrapedLinks: scrapedLinks.length
    },
    isFullSync: true,
    timestamp: new Date().toISOString()
  };
}

// 📥 Obtener datos delta (cambios desde una fecha)
export async function getDeltaData(since) {
  const sinceDate = new Date(since);
  const isFirstSync = sinceDate.getTime() === 0;
  
  if (isFirstSync) {
    console.log("🔄 Primera sincronización detectada - obteniendo datos completos");
    return await getFullData();
  }

  const database = await getDatabase();
  const sinceISO = sinceDate.toISOString();
  
  const [jobs, professions, scrapedLinks] = await Promise.all([
    database.all('SELECT * FROM Job WHERE createdAt > ? ORDER BY createdAt', [sinceISO]),
    database.all('SELECT * FROM Profession WHERE createdAt > ? ORDER BY createdAt', [sinceISO]),
    database.all('SELECT * FROM ScrapedLink WHERE createdAt > ? OR updatedAt > ? ORDER BY createdAt', [sinceISO, sinceISO])
  ]);

  return {
    jobs,
    professions,
    scrapedLinks,
    count: {
      jobs: jobs.length,
      professions: professions.length,
      scrapedLinks: scrapedLinks.length
    },
    isFullSync: false,
    since: sinceISO,
    timestamp: new Date().toISOString()
  };
}

// 📤 Insertar datos recibidos de sincronización
// Insertar un trabajo individual (para job_data en tiempo real)
export async function insertSingleJob(jobData) {
  const database = await getDatabase();
  
  try {
    const insertJobStmt = await database.prepare(`
      INSERT OR REPLACE INTO Job (
        title, company, description, location, salary, vacancies, url, source, queryUsed,
        createdAt, descripcionIA, procesadoIA, rawTitle, rawSalary, rawLocation,
        fechaScrap, relevanceScore, searchKeywords
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    await insertJobStmt.run([ // Ejecuta el statement con los datos del trabajo
      jobData.title, jobData.company, jobData.description, jobData.location, 
      jobData.salary, jobData.vacancies, jobData.url, jobData.source, 
      jobData.queryUsed, jobData.createdAt, jobData.descripcionIA, 
      jobData.procesadoIA, jobData.rawTitle, jobData.rawSalary, 
      jobData.rawLocation, jobData.fechaScrap, jobData.relevanceScore, 
      jobData.searchKeywords
    ]);
    
    await insertJobStmt.finalize();
    return { success: true, message: 'Trabajo insertado correctamente' };
  } catch (error) {
    console.error('❌ Error insertando trabajo individual:', error.message);
    return { success: false, message: error.message };
  }
}

export async function insertSyncData(syncData) {
  const database = await getDatabase();
  const results = {
    jobs: { inserted: 0, updated: 0, errors: 0 },
    professions: { inserted: 0, updated: 0, errors: 0 },
    scrapedLinks: { inserted: 0, updated: 0, errors: 0 }
  };

  const isFullSync = syncData.isFullSync || false;

  try {
    await database.run('BEGIN TRANSACTION');

    // Insertar trabajos
    if (syncData.jobs && syncData.jobs.length > 0) {
      const insertJobStmt = await database.prepare(`
        INSERT OR REPLACE INTO Job (
          title, company, description, location, salary, vacancies, url, source, queryUsed,
          createdAt, descripcionIA, procesadoIA, rawTitle, rawSalary, rawLocation,
          fechaScrap, relevanceScore, searchKeywords
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);

      for (const job of syncData.jobs) {
        try {
          await insertJobStmt.run([
            job.title, job.company, job.description, job.location, job.salary,
            job.vacancies, job.url, job.source, job.queryUsed, job.createdAt,
            job.descripcionIA, job.procesadoIA, job.rawTitle, job.rawSalary,
            job.rawLocation, job.fechaScrap, job.relevanceScore, job.searchKeywords
          ]);
          results.jobs.inserted++;
        } catch (error) {
          results.jobs.errors++;
          console.error('Error insertando trabajo:', error.message);
        }
      }
      await insertJobStmt.finalize();
    }

    // Insertar profesiones
    if (syncData.professions && syncData.professions.length > 0) {
      const insertProfessionStmt = await database.prepare(`
        INSERT OR REPLACE INTO Profession (name, createdAt) VALUES (?, ?)
      `);

      for (const profession of syncData.professions) {
        try {
          await insertProfessionStmt.run([profession.name, profession.createdAt]);
          results.professions.inserted++;
        } catch (error) {
          results.professions.errors++;
          console.error('Error insertando profesión:', error.message);
        }
      }
      await insertProfessionStmt.finalize();
    }

    // Insertar enlaces scrapeados
    if (syncData.scrapedLinks && syncData.scrapedLinks.length > 0) {
      const insertScrapedLinkStmt = await database.prepare(`
        INSERT OR REPLACE INTO ScrapedLink (
          url, source, query, processed, createdAt, updatedAt, retries,
          lastTry, title, foundDate, fechaScrap
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);

      for (const link of syncData.scrapedLinks) {
        try {
          await insertScrapedLinkStmt.run([
            link.url, link.source, link.query, link.processed, link.createdAt,
            link.updatedAt, link.retries, link.lastTry, link.title,
            link.foundDate, link.fechaScrap
          ]);
          results.scrapedLinks.inserted++;
        } catch (error) {
          results.scrapedLinks.errors++;
          console.error('Error insertando enlace scrapeado:', error.message);
        }
      }
      await insertScrapedLinkStmt.finalize();
    }

    await database.run('COMMIT');
    return results;

  } catch (error) {
    await database.run('ROLLBACK');
    console.error('❌ Error en sincronización:', error.message);
    throw error;
  }
}

export { getDatabase };