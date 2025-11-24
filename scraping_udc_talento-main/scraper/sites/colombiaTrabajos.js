import * as cheerio from "cheerio";
import fetchPage from "../../utils/fetchPage.js";
import { MAX_LINKS_PER_SOURCE } from "../../config.js";

export async function scrapeColombiaTrabajosLinks(query) {
  try {
    const encodedQuery = encodeURIComponent(query.trim());
    const searchUrl = `https://colombia.trabajos.com/bolsa-empleo/?IDPAIS=40&BUSCAR.x=0&BUSCAR.y=0&CADENA=${encodedQuery}`;

    console.log("🔍 Buscando en ColombiaTrabajos (solo primera página):", searchUrl);
    const html = await fetchPage(searchUrl);
    if (!html) return [];

    const $ = cheerio.load(html);
    const links = new Set();

    $('a.oferta.j4m_link[href*="/bolsa-empleo/"]').each((_, el) => {
      const href = $(el).attr("href");
      const fullUrl = href.startsWith("http")
        ? href
        : `https://colombia.trabajos.com${href}`;

      links.add(fullUrl);

      // ✅ Solo hasta completar el límite definido
      if (links.size >= MAX_LINKS_PER_SOURCE) return false;
    });

    console.log(`📍 ColombiaTrabajos: ${links.size} enlaces obtenidos`);
    return Array.from(links);
  } catch (error) {
    console.error("❌ Error en ColombiaTrabajos:", error.message);
    return [];
  }
}

export async function scrapeColombiaTrabajosDetails(url) {
  try {
    const html = await fetchPage(url);
    if (!html) return null;

    const $ = cheerio.load(html);

    const title = $("h2.nombre").text().trim() || "No disponible";
    const description =
      $("div.subtitulo p").text().trim().replace(/\s+/g, " ") ||
      "No disponible";

    const location =
      $("div.localizacion").text().replace(/\s+/g, " ").trim() ||
      "No disponible";

    const vacancies =
      $("a#RESPONDEROFERTA3.vacantes").text().trim().match(/\d+/)?.[0] ||
      "No disponible";

    const salary =
      $("div.detalle h4:contains('Salario') + strong").text().trim() ||
      "No disponible";

    const company = $("a.empresa").text().trim() || "No disponible";

    return {
      title,
      description,
      location,
      vacancies,
      salary,
      company,
      url,
      source: "colombiatrabajos",
      fecha: new Date(),
      metadata: {
        fechaScrap: new Date(),
        urlOrigen: url,
      },
    };
  } catch (error) {
    console.error(`❌ Error obteniendo detalles de ${url}:`, error.message);
    return null;
  }
}
