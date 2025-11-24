import * as cheerio from "cheerio";
import fetchPage from "../../utils/fetchPage.js";
import got from "got";
import { MAX_LINKS_PER_SOURCE } from "../../config.js";

export async function scrapeComputrabajoLinks(query) {
  const links = new Set();
  const maxPages = 100;

  try {
    for (let currentPage = 1; currentPage <= maxPages; currentPage++) {
      const formattedQuery = query.replace(/\s+/g, "-").toLowerCase();
      const url = `https://co.computrabajo.com/trabajo-de-${formattedQuery}?p=${currentPage}`;
      console.log(`🔎 Computrabajo - Página ${currentPage}: ${url}`);

      const response = await got(url);
      const $ = cheerio.load(response.body);

      const pageLinks = $("a.js-o-link.fc_base");
      if (pageLinks.length === 0) break;

      pageLinks.each((_, el) => {
        const href = $(el).attr("href");
        if (href) {
          links.add(`https://co.computrabajo.com${href}`);
        }
      });

      if (links.size >= MAX_LINKS_PER_SOURCE) break;
    }

    console.log(`📊 Computrabajo - Total enlaces encontrados: ${links.size}`);
    return Array.from(links);
  } catch (error) {
    console.error("❌ Error al scrapear Computrabajo:", error.message);
    return [];
  }
}

export async function scrapeComputrabajoDetails(url) {
  try {
    console.log("📄 Obteniendo detalles de:", url);

    const html = await fetchPage(url);
    if (!html) return null;

    const $ = cheerio.load(html);

    const title = $("h1.fwB.fs24.mb5.box_detail.w100_m").text().trim();
    const description = $("p.mbB").text().replace(/\s+/g, " ").trim();

    // ✅ Iterar sobre todos los contenedores para encontrar el correcto
    let empresaUbicacion = null;

    $(".container").each((_, el) => {
      const texto = $(el).find("p.fs16").first().text().trim();
      if (texto.includes(" - ")) {
        empresaUbicacion = texto;
        return false; // Detiene el loop al encontrar el correcto
      }
    });

    let company = "Empresa no disponible";
    let location = "Ubicación no disponible";

    if (empresaUbicacion) {
      const [empresa, ...ubicacionParts] = empresaUbicacion.split(" - ");
      company = empresa.trim();
      location = ubicacionParts.join(" - ").trim();
    }

    const salaryTag = $("span.tag.base.mb10").filter((_, el) =>
      $(el).text().includes("$")
    );
    const salary =
      salaryTag.length > 0 ? salaryTag.first().text().trim() : null;

    const data = {
      title,
      description,
      location,
      salary,
      company,
      url,
      source: "computrabajo",
      fecha: new Date(),
      metadata: {
        fechaScrap: new Date(),
        urlOrigen: url,
      },
    };

    console.log("✅ Detalles extraídos para:", data.title);
    return data;
  } catch (error) {
    console.error(`❌ Error obteniendo detalles de ${url}:`, error.message);
    return null;
  }
}