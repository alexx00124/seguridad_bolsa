export const BROWSER_CONFIG = {
  maxConcurrentScrapers: 2,
  timeout: 30000,
  retries: 2,
};

export const JOB_SOURCES = [
  {
    name: "elempleo",
    baseUrl: "https://www.elempleo.com",
    enabled: true,
  },

  {
    name: "colombiatrabajos",
    baseUrl: "https://colombia.trabajos.com",
    enabled: true,
  },
  {
    name: "computrabajo",
    baseUrl: "https://co.computrabajo.com",
    enabled: true,
  },
];

// Ajustamos el límite de links por fuente
export const MAX_LINKS_PER_SOURCE = 5;

export const MONGODB_URI = process.env.MONGODB_URI;
