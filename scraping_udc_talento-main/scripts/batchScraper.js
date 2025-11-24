import { Worker } from "worker_threads";
import { getAllowedProfessions } from "../db/professionService.js";
import { JOB_SOURCES } from "../config.js";

async function runBatchScraping() {
  console.log("🚀 Iniciando scraping por profesiones...\n");

  const professions = await getAllowedProfessions();
  console.log(`📚 Profesiones encontradas en SQLite: ${professions.length}`);
  const sources = JOB_SOURCES.filter((s) => s.enabled);
  console.log(`🛸 Fuentes habilitadas: ${sources.map(s => s.name).join(", ")}`);

  for (const query of professions) {
    console.log(`\n🔍 Procesando profesión: '${query}'`);

    for (const source of sources) {
      console.log(`🧵 Iniciando Worker para ${source.name} con '${query}'`);

      const worker = new Worker("../workers/scraperWorker.js", {
        workerData: {
          query,
          isLoadMore: false,
          source: source.name,
        },
      });

      worker.on("message", (jobData) => {
        console.log(
          `✅ [${source.name}] '${query}': ${jobData.title} guardado en SQLite`
        );
      });

      worker.on("error", (err) => {
        console.error(`❌ [${source.name}] Error con '${query}':`, err);
      });

      worker.on("exit", (code) => {
        console.log(`🚪 [${source.name}] Finalizado para '${query}' con código ${code}`);
      });
    }
  }

  console.log("\n🏁 Scraping masivo finalizado.");
}

runBatchScraping().catch((err) => {
  console.error("💥 Error general en el script:", err);
});
