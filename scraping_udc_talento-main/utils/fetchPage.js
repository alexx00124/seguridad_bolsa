import got from "got";
import { PerformanceMetrics } from "./performance.js";

const USER_AGENTS = [
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36",
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Edge/91.0.864.59 Safari/537.36",
];

// Cambiamos a export default
export default async function fetchPage(url, options = {}) {
  const startTime = PerformanceMetrics.start(`Fetch ${new URL(url).hostname}`);

  try {
    console.log("📥 Fetching:", url);

    const response = await got(url, {
      headers: {
        "User-Agent":
          USER_AGENTS[Math.floor(Math.random() * USER_AGENTS.length)],
        Accept: "text/html,application/xhtml+xml",
        "Accept-Encoding": "gzip, deflate, br",
        "Accept-Language": "es-CO,es;q=0.9",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
        "Upgrade-Insecure-Requests": "1",
      },

      timeout: {
        request: 15000,
      },
      retry: {
        limit: 2,
        methods: ["GET"],
      },
      followRedirect: true,
      ...options,
    });

    return response.body;
  } catch (error) {
    console.error(`❌ Error en ${url}:`, error.message);
    return null;
  } finally {
    PerformanceMetrics.end(`Fetch ${new URL(url).hostname}`, startTime);
  }
}

function getAlternativeUrl(url) {
  const urlObj = new URL(url);

  // Mapa de URLs alternativas
  const alternativePatterns = {
    "www.elempleo.com": [
      (query) => `https://www.elempleo.com/co/ofertas-empleo/${query}`,
      (query) => `https://www.elempleo.com/co/trabajos/${query}`,
    ],
    "colombia.trabajos.com": [
      (query) => `https://colombia.trabajos.com/empleos-${query}`,
      (query) => `https://colombia.trabajos.com/buscar/${query}`,
    ],
  };

  const patterns = alternativePatterns[urlObj.hostname];
  if (!patterns) return null;

  const query = urlObj.pathname
    .split("/")
    .pop()
    .replace(/^empleos-/, "");

  for (const pattern of patterns) {
    const altUrl = pattern(query);
    if (altUrl !== url) return altUrl;
  }

  return null;
}
