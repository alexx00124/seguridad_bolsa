import * as cheerio from "cheerio";
import got from "got";
import { MAX_LINKS_PER_SOURCE } from "../../config.js";
import fetchPage from "../../utils/fetchPage.js";

export async function scrapeElEmpleoLinks(query) {
  const links = new Set();
  const maxPages = 20;

  try {
    for (let currentPage = 1; currentPage <= maxPages; currentPage++) {
      const url = `https://www.elempleo.com/co/ofertas-empleo/trabajo-${encodeURIComponent(query)}`;
      console.log(`🔎 Accediendo a página ${currentPage}: ${url}`);

      const response = await got(url);
      const $ = cheerio.load(response.body);

      let newLinksFound = false;

      $(".article-title, .js-offer-title").each((_, el) => {
        const href = $(el).attr("href") || $(el).find("a").attr("href");
        if (href) {
          const fullUrl = href.startsWith("http")
            ? href
            : `https://www.elempleo.com${href}`;

          if (!links.has(fullUrl)) {
            links.add(fullUrl);
            newLinksFound = true;
          }
        }
      });

      console.log(`📄 Página ${currentPage} - Links acumulados: ${links.size}`);

      // Si ya alcanzamos el límite, terminamos
      if (links.size >= MAX_LINKS_PER_SOURCE) break;

      // Si no hubo nuevos links en esta iteración, paramos
      if (!newLinksFound) break;
    }

    console.log(`✅ Total de enlaces únicos encontrados: ${links.size}`);
    return Array.from(links);
  } catch (error) {
    console.error("❌ Error al scrapear ElEmpleo:", error.message);
    return [];
  }
}

export async function scrapeElEmpleoDetails(url) {
  try {
    console.log("📄 Obteniendo detalles de:", url);

    const html = await fetchPage(url);
    if (!html) return null;

    const $ = cheerio.load(html);

    const locationRaw = $("span.js-joboffer-city").first().text().trim();
    const locationLines = locationRaw
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    const location =
      [...new Set(locationLines)].join(" ") || "Ubicación no disponible";

    const salaryRaw = $("span.js-joboffer-salary").first().text().trim();
    const salaryLines = salaryRaw
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    const salary =
      [...new Set(salaryLines)].join(" ") || "Salario no disponible";

    const data = {
      title:
        $("h1.ee-mod.ee-offer-title.js-offer-title").text().trim() ||
        "Título no disponible",

      description:
        $("div.description-block span").text().replace(/\s+/g, " ").trim() ||
        "Descripción no disponible",

      location,
      salary,

      vacancies: (() => {
        const vacancyText = $("p.js-vacancy").text().trim();
        const match = vacancyText.match(/\d+/);
        return match ? match[0] : "Número de vacantes no disponible";
      })(),

      company:
        $(".js-company-link strong").text().trim() ||
        $(".js-company-link").text().trim() ||
        "Empresa no disponible",

      url,
      source: "elempleo",
      fecha: new Date(),

      metadata: {
        fechaScrap: new Date(),
        urlOrigen: url,
      },
    };

    console.log("✅ Detalles extraídos para:", data.title);
    return data;
  } catch (error) {
    console.error(`❌ Error obteniendo detalles de ${url}:`, error);
    return null;
  }
}