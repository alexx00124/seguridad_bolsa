import ScrapingService from './scrapingService.js';

// Singleton para evitar múltiples conexiones
let scrapingServiceInstance = null;

export function getScrapingService() {
    if (!scrapingServiceInstance) {
        scrapingServiceInstance = new ScrapingService();
    }
    return scrapingServiceInstance;
}

export default getScrapingService;