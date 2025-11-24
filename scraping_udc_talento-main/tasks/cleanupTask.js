import cron from "node-cron";
import { cleanOldLinks } from "../db/prismaService.js";

function startMonthlyCleanup() {
  cron.schedule("0 0 1 * *", async () => {
    console.log("🧹 Limpieza mensual iniciada (1er día del mes a las 00:00)");

    const fechaLimite = new Date();
    fechaLimite.setDate(fechaLimite.getDate() - 30);

    try {
      const { count } = await cleanOldLinks(fechaLimite);
      console.log(`✅ Se eliminaron ${count} enlaces con más de 30 días`);
    } catch (error) {
      console.error("❌ Error durante limpieza mensual:", error);
    }
  });
}

export { startMonthlyCleanup };