export const SEARCH_PATTERNS = {
  computrabajo: {
    baseUrl: "https://co.computrabajo.com",
    searchPatterns: [
      (query) => `/empleos-de-${encodeURIComponent(query)}`,
      (query) => `/trabajo-de-${encodeURIComponent(query)}`,
      (query) => `/empleos/${encodeURIComponent(query)}`,
    ],
  },
  trabajando: {
    baseUrl: "https://www.trabajando.com.co",
    searchPatterns: [
      (query) => `/empleos/${encodeURIComponent(query)}`,
      (query) => `/buscar-trabajo-de-${encodeURIComponent(query)}`,
    ],
  },
};

export function buildSearchUrls(query, source) {
  const siteConfig = SEARCH_PATTERNS[source];
  if (!siteConfig) return [];

  return siteConfig.searchPatterns.map((pattern) => {
    const path = pattern(query);
    return `${siteConfig.baseUrl}${path}`;
  });
}
